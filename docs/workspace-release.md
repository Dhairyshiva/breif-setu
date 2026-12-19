# Workspace changes and verification

## Design
The shared shell uses a white navigation rail, lavender workspace, violet actions and keyboard focus rings. Card surfaces, buttons and metric links are shared by both roles. The existing dark-mode preference remains available. The community view follows the conversation reference, the editor retains its document and guidance columns, and project workspaces show timestamped events. Read states live in the database.

## Deployment
1. Install the lockfile with npm ci. Configure the variables in .env.local.example using your own Supabase and AI service settings. Keep private keys on the server.
2. Compare the existing database with the initial migration. On a matching database, apply 202612190001_workspace_events.sql once before deploying this version. Back up existing data first. The change creates event and invitation tables with row-level policies, an assessment recipient column, triggers and an invitation response function. Only future activity appears in history.
3. Check private project-assets storage permissions for project participants and community members. Group attachments use the communities/<community ID>/ prefix, a 3 MB limit and signed download links. Review policies on the original tables before allowing public access. The original migration does not configure them.
4. Run npm run build and npm start. Test with two distinct signed-in accounts. Demo mode is isolated and cannot verify these checks.

## Checks
For isolated PostgreSQL checks install @electric-sql/pglite as a temporary test dependency and run node tests/workspace-events.mjs from the repository root. The script creates an in-memory database with simulated authentication functions. It tests event creation, read state visibility and acceptance of an invitation. It does not contact Supabase.

For live acceptance, create a community, invite a freelancer, accept from the freelancer dashboard and exchange a message and file. Refresh both browsers. Publish an assessment, submit an answer, grade it and check the result. Save a brief with a missing budget, reload, approve it and invite a freelancer to an unassigned project. Check that another account cannot access the brief, private files, scores or messages. Verify that each action appears only for the intended recipients.
