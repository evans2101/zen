# ALAN / zen

This repository contains the ALAN hijab catalog and partner applications.

- For each user-requested ALAN change, work in the local checkout, verify the affected behavior, then commit and push the task's changes to `origin/main` without waiting for a separate push request. Report the remote commit after verifying it. A later user instruction to keep a change local overrides this default.
- Keep commits scoped to the ALAN task. Exclude credentials, lead data under `data/`, and unmanaged folders or changes belonging to other projects.
- Preview local changes on port 4173 on the owner's Mac. Use `PORT=4173 npm run dev` or `Jalankan-ALAN.command` so the same checkout serves edited source and assets. Keep production startup on `npm start`.
