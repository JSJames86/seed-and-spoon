-- New accounts were added to every chat channel, including board and staff.
-- Access is by invitation for families, donors, volunteers and board, so
-- channel membership must be given on purpose by an admin.
-- The function is kept (unused) so a role-based version can replace it later.
drop trigger if exists on_auth_user_created_add_channels on auth.users;
