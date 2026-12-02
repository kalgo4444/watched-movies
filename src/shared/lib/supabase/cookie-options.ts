// No browser Supabase client exists, so scripts never need to read the session cookie.
export const cookieOptions = {
	httpOnly: true,
	secure: process.env.NODE_ENV === 'production',
};
