# Event photos

One folder per event, named after the event's address on the dashboard (`/events/<folder>`). Each holds `photos.csv`: the Macaulay Library photos shown in that event's "Photos from the count" panel.

Add one row per photo:

| Column              | What to put                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `common_name`       | The bird, e.g. `Indian Peafowl`                                                                   |
| `ml_asset_id`       | The Macaulay Library asset number: `612488413`, `ML612488413` or the full asset link              |
| `license`           | Optional. Only if the photographer released the photo under one, e.g. `CC BY-SA 4.0`              |
| `photographer_name` | Optional. The photographer, if the Macaulay Library page names someone else                       |
| `sample`            | Optional. `yes` for placeholder photos (the site then says they're samples); blank for real picks |

Then run `npm run photos`. It fills in the remaining columns from the Macaulay Library (`ml_common_name`, `scientific_name`, `photographer`, `location`, `date`, `width`, `height`, `ml_page`, `embed_url`, `image_url`); edits to those columns are overwritten. It also creates a folder and an empty `photos.csv` for any event that doesn't have one, and warns about rows it can't use.

An event with no rows shows no photo panel.
