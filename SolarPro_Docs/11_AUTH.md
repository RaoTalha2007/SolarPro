# Authentication & Authorization
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Authentication (MVP)

- **Provider:** Google Sign-In via AppSheet
- **Requirement:** Users must sign in with an allowed Google account
- **No anonymous access**

## 2. Authorization Model (MVP)

Simple single-team model:

| Role | Description | Access |
|------|-------------|--------|
| Owner / Admin | Business owner or primary operator | Full read/write on all data |
| (Future) Staff | Installer or sales helper | Limited views + update on assigned records |
| Customer | External | No login; receives PDF only |

In MVP, effectively one privileged role.

## 3. Data Access Controls

1. **AppSheet Security**
   - Require user sign-in = ON
   - Optionally use security filters / slices if multiple users are added later

2. **Google Sheet**
   - Share only with specific Google accounts that need access
   - Do **not** set to “Anyone with the link”
   - Prefer restricted Editor access

3. **Google Drive (PDFs)**
   - Dedicated folder with restricted sharing
   - Generated files inherit folder permissions or are set to specific people
   - Avoid “Anyone with the link can view” for sensitive customer quotes unless explicitly desired

## 4. Sensitive Data Handling

- Phone numbers and GPS are business-sensitive
- Collect only what is needed
- Provide archive capability so old records can be hidden
- Never publish the source Sheet publicly

## 5. Session & Access Hygiene

- Users should sign out on shared devices
- Periodically review who has access to the Sheet and Drive folder
- Revoke access immediately when a team member leaves

## 6. Future Authorization Enhancements

- Role column in a Users table
- Security filters based on role or assigned ClientID / QuoteID
- Installer view limited to “My Jobs”
- Audit log of who changed rates or quotation status

## 7. Compliance Notes

- This is a small-business internal tool
- Owner remains responsible for local data-protection expectations
- Keep customer data retention policy simple and documented
