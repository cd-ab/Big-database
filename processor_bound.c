#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <signal.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <fcntl.h>
#include <sched.h>
#include <string.h>

#define STACK_SIZE (1024 * 1024)  // 1MB stack
#define CPU_LIMIT_SECS 1000

static volatile int keep_running = 1;

static void handle_signal(int sig)
{
    (void)sig;
    keep_running = 0;
}

static int cpu_worker(void *arg)
{
    (void)arg;
    
    // Set CPU limit for this process
    struct rlimit rlim;
    rlim.rlim_cur = CPU_LIMIT_SECS;
    rlim.rlim_max = CPU_LIMIT_SECS;
    if (setrlimit(RLIMIT_CPU, &rlim) != 0) {
        perror("setrlimit");
        return 1;
    }

    printf("Child: CPU limit set to %d seconds\n", CPU_LIMIT_SECS);
    printf("Child: Starting CPU burn...\n");
    fflush(stdout);

    // CPU-bound loop (no I/O)
    unsigned long long i = 0;
    while (keep_running) {
        i++;
        volatile unsigned long long x = i * 17ULL;
        (void)x;
    }

    printf("Child: Finished. Iterations: %llu\n", i);
    return 0;
}

static void daemonize_parent(void)
{
    // Parent continues here as daemon
    
    if (setsid() < 0) {
        perror("setsid");
        exit(1);
    }

    if (chdir("/") < 0) {
        perror("chdir");
        exit(1);
    }

    // Close and redirect standard fds
    close(STDIN_FILENO);
    close(STDOUT_FILENO);
    close(STDERR_FILENO);

    int devnull = open("/dev/null", O_RDWR);
    if (devnull < 0) {
        perror("open /dev/null");
        exit(1);
    }
    dup(devnull);
    dup(devnull);
}

int main(void)
{
    struct sigaction sa;
    pid_t pid;
    int status;

    // Setup signal handlers
    sa.sa_handler = handle_signal;
    sigemptyset(&sa.sa_mask);
    sa.sa_flags = 0;
    sigaction(SIGTERM, &sa, NULL);
    sigaction(SIGINT, &sa, NULL);

    // Allocate stack for the child
    char *stack = malloc(STACK_SIZE);
    if (!stack) {
        perror("malloc");
        return 1;
    }

    char *stack_top = stack + STACK_SIZE;

    // Clone with a new IPC namespace (and inherit signal handling with SIGCHLD)
    pid = clone(
        cpu_worker,

        stack_top,
        CLONE_NEWIPC | CLONE_NEWPID,  // New IPC + PID namespace
        NULL
    );

    if (pid < 0) {
        perror("clone");
        free(stack);
        return 1;
    }

    // Parent daemonizes itself
    daemonize_parent();

    // Parent waits for child
    waitpid(pid, &status, 0);

    free(stack);
    return 0;
}
