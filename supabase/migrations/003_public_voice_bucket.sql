-- Make voice-notes bucket public so files can be played directly via URL
-- Files are still scoped per user (user_id/timestamp.webm) so they are not guessable
update storage.buckets set public = true where id = 'voice-notes';
