#!/usr/bin/perl

use strict;
use warnings;
use List::Util 'shuffle';

my $file = "/home/greazzy/perl_/SnapTube Video";
chdir($file) or die "cannot change dir: $!";

# Collect all matching mp4 files
my @playlist;
opendir(my $in, $file) or die "cant open directory: $!";
while (my $list = readdir($in)) {
    next if ($list eq '1' || $list eq '2' || $list =~ /^\.\.\./);
    if ($list =~ /vonoff1700/i && $list =~ /\.mp4$/i) {
        push(@playlist, $list);
    }
}
close($in);
open (my $log, '>', 'junk.log') or die "cannot  open junk.log:$!";
open (STDOUT, '>&', $log) or die "cannot redirect stdout:$!";
open (STDERR, '>&', $log) or die "cannot redirect stderr:$!";
close($log);
if (@playlist == 0) {
    die "No matching video files found\n";
}

print "Starting random playlist with " . scalar(@playlist) . " videos...\n";
print "Press Ctrl+C to exit\n";
print "In cvlc: 'n' = next, 'p' = pause, 'q' = quit, 'b' = previous\n\n";

# Set up signal handler for graceful exit on Ctrl+C
$SIG{INT} = sub {
    print "\n\nInterrupted by user. Exiting...\n";
    exit 0;
};

#create child to run cvlc

my $pid=fork();
if($pid==0){
# Shuffle playlist
my @random_playlist = shuffle(@playlist);

# Pass ALL videos to a single cvlc instance for proper playlist controls
print "Playing " . scalar(@random_playlist) . " videos in random order...\n";
system('cvlc',  @random_playlist);

print "\nPlaylist finished.\n";
}
else{
 waitpid($pid, 0);
 }

