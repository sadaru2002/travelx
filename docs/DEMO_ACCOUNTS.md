# TravelX demo accounts

Use these starter credentials on the TravelX sign-in page. They are public demo credentials for the demo database.

| Name | Account type | Email | Initial password |
| --- | --- | --- | --- |
| Maya Perera | Approved operator | `maya.operator@travelx.example` | `MayaDemo-Tours7!` |
| Kavindu Silva | Approved operator | `kavindu.operator@travelx.example` | `KavinduDemo-Coast8!` |
| Nethmi Fernando | Operator awaiting approval | `nethmi.operator@travelx.example` | `NethmiDemo-Guide9!` |
| Amal Jayasinghe | Traveler | `amal.traveler@travelx.example` | `AmalDemo-Trips4!` |
| Isuri Herath | Traveler | `isuri.traveler@travelx.example` | `IsuriDemo-Travel5!` |

Sign in to the existing administrator account using its current credentials to review Nethmi’s application.

## Load the sample data

Run `npm run seed:demo` from the repository root. The script uses the `MONGO_URI` in the environment or in the root `.env` file. It creates six published tours with photos stored in `imageDataUrl`, two scheduled departures per tour, and confirmed and declined booking examples with matching notifications. Dates are set relative to the first seed run. Rerunning the command inserts missing fixtures and keeps existing records, including any account changes and original dates.
