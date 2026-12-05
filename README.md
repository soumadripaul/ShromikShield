# SHROMIKSHIELD

The frontend application and its npm manifest are in [`Frontend`](./Frontend).
There is no `package.json` at the repository root, so run npm from that folder
or use npm's `--prefix` option from the root.

From the repository root:

```powershell
npm --prefix Frontend install
npm --prefix Frontend run dev
```

The development server prints the local URL when it starts. Other frontend
commands can be run the same way, for example:

```powershell
npm --prefix Frontend run build
npm --prefix Frontend run lint
npm --prefix Frontend run test:run
```

Alternatively, change to `Frontend` first and run the commands there:

```powershell
Set-Location .\Frontend
npm install
npm run dev
```
