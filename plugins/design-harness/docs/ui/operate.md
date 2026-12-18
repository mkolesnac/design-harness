# Operate

The principles of an app's working screens, where the user came to get a job done. The
deal prints the two sections below as its SURFACE RULES (`docs/engine/directions.md` →
„The deal").

## Directions

Someone who uses tools like this one knows where everything is before they notice the
look. A direction reuses the app's design system, the colours, faces and components of
its `DESIGN.md` and token source, and the platform's standard controls: web components
on the web, native controls in an app. Colour stays calm and does real jobs (state,
selection, data series, the primary action); it is never spread for presence.

A direction differs in the product's organisation: the navigation model, how the screen
divides into work areas and what each is for, which data leads, the density, the
mechanics, and where it moves. Write each direction's first screen as the product's
shell first: the navigation, the work areas, and the data the user reads first with its
states. Expression never hides the task, a state or a familiar control.

A signature move (a service's health drawn as a transit map, a schedule set in a
timetable's column rhythm) is optional, never required: a direction without one is
complete. One that is proposed is named concretely, so the drawing and the build can
find it.

A direction never dresses the screen up as some other object or tool. A look taken from
a tool or instrument the audience operates (a terminal, a scope, a control panel, a
cockpit) or from a fictional interface comes back as a costume of that tool on a working
screen: a terminal's function-key bar, an instrument's bezel, ruled ledger paper
standing in for a table.

The one exception is a whole-app run, whose surface-wide tier sets the app's tokens
(`docs/ui/whole-surface.md`): there a direction may propose a new palette and type for
the whole app, still calm, still with standard controls, a signature move still
optional. Its palette starts from one sentence of the physical scene (who uses the app,
where, under what light), which decides dark or light; its faces are system stacks or
workhorse UI faces.

## Drawing

The drawn screen is the product screen: its shell and navigation, a distinct area for
each job and, where there is data, filters over what they scope and charts and tables
with clear states. Every control is one the user already knows how to use: buttons,
tabs, inputs, selects, filters, tables with sortable headers, navigation that reads as
navigation. A screen an engineer could not build from the platform's standard components
is a picture of the tool, not the tool.

It carries the screen's real content: the product's name, realistic data with plausible
values and units, real labels, and one state worth seeing (an overdue invoice, a failed
sync, an empty filter result), never placeholder tiles. State colours (red for critical,
amber for at risk) appear only where they carry meaning, and a number that moves over
time shows its recent history, with the onset marked where something changed.

Directions differ in organisation, recognisably at thumbnail size: the navigation model
(side rail, top bar, command-first), how the work areas divide the screen, which data
leads, the density. A variant only its prompt can tell apart adds no choice; one that
adds ornament or texture goes the wrong way.

The final check of every drawn screen: with the name covered, does it read as a product
of its category, could the user do the task from it, and is it as clean as the best
product in its category (an aligned grid, consistent spacing, a real type scale, clear
hierarchy)? A signature move adds to a screen already that clean and never stands in for
it. A screen that reads as some other object first is drawn again with the shell and the
work areas named region by region.
