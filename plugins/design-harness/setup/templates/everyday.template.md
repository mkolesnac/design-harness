<!-- design-harness:everyday begin {{surface}}: written by design-harness (text {{stamp}}), which rewrites what lies between these two lines -->
## Design work on {{where}} outside a design run

{{whereStart}} is the design-harness surface `{{surface}}`, {{kindNoun}}. Its records say how
it must look and read: `{{design}}`, the look as built{{designAbsent}}, and `{{product}}`:
who uses it, „What binds every design direction" and „Design-run
instructions". Paths here are relative to the project root. A run of
`/design-harness:improve` follows its own procedure and passes over this section, and so does
every change the owner asks for in a design run's session after its report, which
`/design-harness:lessons` files as that session's lessons; it is for every other piece of
work here.

- **Before changing anything a user sees**, read `{{design}}` and `{{product}}` and build
  within them: a colour, a size or a spacing is {{tokens}}, never a new literal value;
  a component is one the code already has.
- **A request about how something should look, read or work** goes through
  `/design-harness:improve {{surface}}/<{{scopeWord}}> <the request>`: a design problem
  („this list is heavy"), a rework, a new {{unit}} designed from a brief. {{lane}}
- **A change that adds or changes a token** edits {{tokenFile}} and, where `{{design}}`
  exists, its frontmatter, in the same change{{classRule}}. A change the rules of `{{design}}` do not
  cover is named at the end of the reply, with the `/design-harness:improve` command that
  would design it.
- **Pages are looked at** with `playwright-cli` in a named session or a `design-harness`
  capture tool, never the owner's own browser.{{check}}
- **When the owner corrects a design** („make it quieter", „the empty state should say
  X"), the reply that makes the correction ends by offering `/design-harness:lessons
  {{surface}}`, so the correction reaches the records.
<!-- design-harness:everyday end {{surface}} -->
