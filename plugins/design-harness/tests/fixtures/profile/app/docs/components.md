# The app's components — the implementation skill

Which component when, the anatomy of a screen, and writing in the interface. The
implementer reads it in full; Assessment A reads only „Writing in the interface"
(`app/PRODUCT.md` → „Design-run instructions").

## Which component when

- A list of records is a table, one row per record; a row opens its record in a drawer.
- A choice of three or fewer is a segmented control; of more, a select.
- An action that sends asks first in a modal, naming what it sends and to whom.

## The anatomy of a screen

The title, the one primary action at its right, the filters, then the content. A screen
has one primary action.

## Writing in the interface

- A button says what it does, a verb and its object: „Send invoice", never „OK".
- An amount is written with its currency and two decimals: $463.10.
- An empty state says what will be there and the one action that fills it.
