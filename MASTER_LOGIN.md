# Master Login — dev@mail.com

## Credentials

| Field | Value |
|---|---|
| Email / Username | `dev@mail.com` / `dev` |
| Password | `dev@1234` |
| Name | Developer (Master Admin) |
| Role | `super_admin` |
| Status | Active (`isLocked: false`, `failedAttempts: 0`) |

## How to log in

1. Open the site, click **কলেজ লগইন** (bottom-left) or the admin button in the header/footer.
2. Enter `dev@mail.com` and `dev@1234`, then **লগইন করুন**.
3. The login screen itself shows this master credential, under the old `admin / admin123` default.

The old master still works unchanged: `admin` / `admin123`
(or `principal@rajcourtcollege.edu.bd` / `RCC@Admin2026`).

## Visible RBAC — what this account can see and do

Logged in as `dev@mail.com`, the dashboard header shows
**সুপার অ্যাডমিন (Full Control)** and every tab is visible, because
`hasPermission()` returns `true` for super_admin.

Full permission list (all 11, stored on the user record):

`pages, students, slider, leadership, gallery, notices, cards, sidebar, menu_order, settings, rbac`

In the dashboard, open the **রোল পারমিশন ও ইউজার লক** tab
(super_admin only). The master account appears at the top of the list as:

- **Developer (Master Admin)** — ★ MASTER badge, সুপার অ্যাডমিন badge, সক্রিয়
- ইউজারনেম: `dev` • ইমেইল: `dev@mail.com` • পাসওয়ার্ড: `dev@1234` (shown in plain text, as with all accounts in this project)
- অনুমোদিত পারমিশন: সবকিছু (Full Access)

From that tab you can edit the master account, change its password,
add new editor / super_admin users, tick any of the 11 permissions
(all 11 are now checkboxes in the edit form), and unlock accounts
locked after 3 wrong passwords. The master account cannot be deleted
from the UI — the delete button is hidden for every `super_admin`.

## Where it is defined

- `src/data/defaultCollegeData.ts` — `MASTER_DEV_USER` (exported constant),
  first entry of `defaultUserRoles`. This is what `seedAllToFirestore()`
  and `migrateToNewFirebaseProject()` push to Firestore collection
  `user_roles` (document id `role-master-dev`).
- `src/firebase/services.ts` — `fetchUserRoles()` re-injects the master
  account if an already-deployed `user_roles` collection does not contain
  `dev@mail.com` yet, and writes it back to Firestore + localStorage.
  So no manual re-seed is needed on an existing deployment — just reload
  the site once and log in.
- `src/admin/AdminDashboard.tsx` — login handler (`handleInstitutionalLogin`)
  matches `dev@mail.com` / `dev@1234` exactly, falls back to
  `MASTER_DEV_USER` even if the roles list has not loaded, and bypasses
  the 3-failed-attempts lock for this exact credential (so the master can
  always get back in and unlock others). The RBAC list also forces the
  master entry to be shown even from a stale cached roles list.

## If the account does not appear yet (existing Firestore)

1. Log in with the old master (`admin` / `admin123`).
2. Open the **🔥 ফায়ারবেস শিফট ও ডেটাবেস** tab and run the full
   database sync/seed — it pushes `defaultUserRoles`, including the master.
3. Or simply reload the homepage once: `fetchUserRoles()` injects it
   automatically on load. Then check the RBAC tab.

## Changing the password

Log in as `dev@mail.com`, open **রোল পারমিশন ও ইউজার লক**, click the
edit (pencil) icon on the Developer row, change the password field and
save. That updates Firestore (`user_roles/role-master-dev`) and the
local cache. **Important:** if you change the password there, also
update `MASTER_DEV_USER.password` in `defaultCollegeData.ts` and the
`dev@1234` check in `AdminDashboard.tsx`, otherwise a future re-seed
would restore the old password.

## Security note

This project stores account passwords in plain text in the
`user_roles` Firestore collection and in `defaultCollegeData.ts` —
that is the existing design of this codebase, not something added here.
`dev@1234` is a weak, shared demo password. Change it to a strong,
unique password before production use, and do not reuse it elsewhere.
