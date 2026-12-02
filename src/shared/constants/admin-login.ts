/** The internal route of the admin sign-in page. From outside it answers 404 once ADMIN_LOGIN_PATH is set. */
export const ADMIN_LOGIN_ROUTE = "/admin/login";

// One segment; the digit keeps it apart from every route segment, which are all words.
export const ADMIN_LOGIN_PATH_PATTERN = /^\/(?=[a-z0-9-]*\d)[a-z0-9-]{16,64}$/;
