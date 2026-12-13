"use strict";
/*
  Connection settings for Supabase.

  Fill in the two values from your Supabase project
  (Project Settings -> API Keys, and the project URL in the Connect dialog).

  Use the PUBLISHABLE key (starts with sb_publishable_). It is meant to be public:
  it can only do what the security rules in supabase/schema.sql allow.

  NEVER put the secret key (starts with sb_secret_) or the "service_role" key here.
  Anyone can read this file in their browser, and the secret key bypasses all security.

  While the values below still say YOUR-PROJECT, the site ignores Supabase and shows
  the text written in index.html.
*/
window.SITE_CONFIG = {
    supabaseUrl: "https://xwzwmbciqxpmkwxebsdr.supabase.co",
    supabaseKey: "sb_publishable_6UZhnZwVxr8eAnXqtivHCw_zgDVE26D",
};
