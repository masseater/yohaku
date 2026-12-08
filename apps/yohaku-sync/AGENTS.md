# yohaku-sync

This workspace is `yohaku.masseater.dev`. It syncs Yohaku manuscripts between the owner's devices.

The `verify` workflow deploys it on each push to main with `vp run -r deploy:production`, using the Cloudflare credentials the credential broker grants this repository. The stack keeps the name `masseater-dev-yohaku-sync` and the stage `prod` it had in masseater/masseater.dev, so the deploy updates the same Worker, Access application and D1 database.
