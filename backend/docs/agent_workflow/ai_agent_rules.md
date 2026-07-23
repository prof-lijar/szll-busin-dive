# Backend AI Agent Instructions & Rules

1. **Modular Isolation**: When adding a new domain feature (e.g. `demographics` or `buildings`), create a new directory inside `app/modules/<new_domain>/` containing `models.py`, `schemas.py`, `service.py`, and `router.py`. Register the router in `app/main.py`.
2. **Unified Naming**: Always use English snake_case for column names, variable names, and endpoint paths.
3. **Environment & Security**:
   - Never hardcode credentials, passwords, or secret keys in source files.
   - Use `app.core.config.settings` for all environment options.
   - Respect `ENVIRONMENT=production` vs `ENVIRONMENT=development` flags.
   - Never log sensitive payload attributes or database connection strings containing raw passwords.
4. **No Direct Model Mutations in Routers**: Routers must only validate HTTP requests and pass parameters to service functions.
5. **Backwards Compatibility**: Do not change existing DB table field names without providing corresponding migration or script updates.
