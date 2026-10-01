#define _GNU_SOURCE

#include <errno.h>
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

#define MAX_ARGS 64

static volatile sig_atomic_t child_exited = 0;

static void reap_children(int signal_number)
{
    (void)signal_number;
    child_exited = 1;
}

static void reap_zombies(void)
{
    int status;

    while (waitpid(-1, &status, WNOHANG) > 0) {
        /* Reap all orphaned children adopted by PID 1. */
    }

    child_exited = 0;
}

static int tokenize(char *line, char **argv)
{
    int argc = 0;
    char *token = strtok(line, " \t\r\n");

    while (token != NULL && argc < MAX_ARGS - 1) {
        argv[argc++] = token;
        token = strtok(NULL, " \t\r\n");
    }

    argv[argc] = NULL;
    return argc;
}

static void print_prompt(void)
{
    char hostname[256];

    if (gethostname(hostname, sizeof(hostname)) != 0) {
        strcpy(hostname, "container");
    }

    hostname[sizeof(hostname) - 1] = '\0';

    printf("root@%s:/# ", hostname);
    fflush(stdout);
}

static int run_external(char **argv)
{
    pid_t pid;
    int status;

    pid = fork();

    if (pid < 0) {
        perror("fork");
        return 1;
    }

    if (pid == 0) {
        /*
         * The child gets default signal handling. PID 1's special signal
         * behavior must not be inherited by commands.
         */
        signal(SIGINT, SIG_DFL);
        signal(SIGTERM, SIG_DFL);
        signal(SIGCHLD, SIG_DFL);

        execvp(argv[0], argv);

        fprintf(stderr, "%s: %s\n", argv[0], strerror(errno));
        _exit(errno == ENOENT ? 127 : 126);
    }

    /*
     * Wait for the foreground command while still allowing PID 1 to
     * receive container signals.
     */
    for (;;) {
        pid_t result = waitpid(pid, &status, 0);

        if (result == pid) {
            break;
        }

        if (result < 0 && errno == EINTR) {
            if (child_exited) {
                reap_zombies();
            }
            continue;
        }

        if (result < 0) {
            perror("waitpid");
            return 1;
        }
    }

    if (WIFEXITED(status)) {
        return WEXITSTATUS(status);
    }

    if (WIFSIGNALED(status)) {
        return 128 + WTERMSIG(status);
    }

    return 1;
}

static int builtin_command(int argc, char **argv, int *should_exit)
{
    if (argc == 0) {
        return 1;
    }

    if (strcmp(argv[0], "exit") == 0) {
        *should_exit = 1;
        return 1;
    }

    if (strcmp(argv[0], "cd") == 0) {
        const char *directory = argc > 1 ? argv[1] : getenv("HOME");

        if (directory == NULL) {
            directory = "/";
        }

        if (chdir(directory) != 0) {
            perror("cd");
        }

        return 1;
    }

    if (strcmp(argv[0], "pwd") == 0) {
        char directory[4096];

        if (getcwd(directory, sizeof(directory)) != NULL) {
            puts(directory);
        } else {
            perror("pwd");
        }

        return 1;
    }

    if (strcmp(argv[0], "export") == 0) {
        if (argc != 2) {
            fprintf(stderr, "usage: export NAME=VALUE\n");
            return 1;
        }

        char *assignment = strdup(argv[1]);

        if (assignment == NULL) {
            perror("strdup");
            return 1;
        }

        char *equals = strchr(assignment, '=');

        if (equals == NULL) {
            fprintf(stderr, "export: expected NAME=VALUE\n");
            free(assignment);
            return 1;
        }

        *equals = '\0';

        if (setenv(assignment, equals + 1, 1) != 0) {
            perror("export");
        }

        free(assignment);
        return 1;
    }

    if (strcmp(argv[0], "echo") == 0) {
        for (int i = 1; i < argc; i++) {
            if (i > 1) {
                putchar(' ');
            }
            fputs(argv[i], stdout);
        }

        putchar('\n');
        return 1;
    }

    return 0;
}

static int shell_loop(void)
{
    char *line = NULL;
    size_t line_capacity = 0;
    int should_exit = 0;
    int exit_status = 0;

    while (!should_exit) {
        if (child_exited) {
            reap_zombies();
        }

        print_prompt();

        errno = 0;
        ssize_t length = getline(&line, &line_capacity, stdin);

        if (length < 0) {
            if (errno == EINTR) {
                clearerr(stdin);
                putchar('\n');
                continue;
            }

            putchar('\n');
            break;
        }

        if (length == 0) {
            continue;
        }

        char *argv[MAX_ARGS];
        int argc = tokenize(line, argv);

        if (argc == 0) {
            continue;
        }

        if (!builtin_command(argc, argv, &should_exit)) {
            exit_status = run_external(argv);
        }
    }

    free(line);
    return exit_status;
}

int main(int argc, char **argv)
{
    /*
     * These handlers are installed before the shell starts because this
     * process is PID 1 inside the container.
     */
    struct sigaction child_action;
    memset(&child_action, 0, sizeof(child_action));
    child_action.sa_handler = reap_children;
    sigemptyset(&child_action.sa_mask);
    sigaction(SIGCHLD, &child_action, NULL);

    /*
     * If arguments are provided to the container, execute them directly:
     *
     *   docker run image command arg1 arg2
     */
    if (argc > 1) {
        execvp(argv[1], &argv[1]);

        fprintf(stderr, "%s: %s\n", argv[1], strerror(errno));
        return errno == ENOENT ? 127 : 126;
    }

    /*
     * Make the container's starting directory explicit.
     */
    if (chdir("/") != 0) {
        perror("chdir");
    }

    setenv("PS1", "container# ", 1);

    return shell_loop();
}
