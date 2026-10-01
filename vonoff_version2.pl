#!/usr/bin/perl


#use strict;
use warnings;
use List::Util 'shuffle';
use Term::ANSIColor qw(:constants);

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

if (@playlist == 0) {
    die RED . "No matching video files found\n" . RESET;
}

print BOLD_BLUE . "═" x 60 . "\n" . RESET;
print BOLD_BLUE . "🎵  SnapTube Random Video Player" . RESET . " (vonoff1700)\n";
print BOLD_BLUE . "═" x 60 . "\n" . RESET;
print "Found " . GREEN . scalar(@playlist) . RESET . " videos\n";
print "Press " . YELLOW . "Ctrl+C" . RESET . " to exit anytime\n";
print "cvlc controls: " . CYAN . "n=next, b=previous, p=pause, q=quit" . RESET . "\n\n";

# Set up signal handler for graceful exit on Ctrl+C
my $interrupted = 0;
$SIG{INT} = sub {
    $interrupted = 1;
    print "\n" . YELLOW . "⏸  Interrupted! Exiting gracefully..." . RESET . "\n";
    exit 0;
};

# Main loop - keeps reshuffling and playing
my $loop_count = 0;
while (1) {
    $loop_count++;
    my @random_playlist = shuffle(@playlist);
    
    print BOLD . "🔀  Loop #$loop_count - Reshuffled playlist!" . RESET . "\n";
    print "Playing $loop_count of " . GREEN . scalar(@random_playlist) . RESET . " videos\n\n";
    
    my $counter = 0;
    foreach my $song (@random_playlist) {
        $counter++;
        
        # Show progress with colored counter
        print "[" . GREEN . "$counter/$#random_playlist" . RESET . "] ";
        print BOLD_WHITE . $song . RESET . "\n";
        
        # Launch cvlc with the video
        system("cvlc", $song);
        
        # If cvlc exited (user pressed q), check if we should continue
        if ($interrupted) {
            print YELLOW . "\n⚠  Playlist interrupted at video $counter of " . scalar(@random_playlist) . RESET . "\n";
            exit 0;
        }
    }
    
    print "\n" . GREEN . "✓  Playlist complete!" . RESET . "\n";
    print "Auto-reshuffling in 3 seconds... (Ctrl+C to stop)\n\n";
    sleep(3);
}
