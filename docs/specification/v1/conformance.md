# Conformance

::: warning Draft
This version may still change before it is published.
:::

A checker conforms to this version when, for every case in [`conformance/cases.json`](https://github.com/verifiableplanformat/vpf/blob/main/conformance/cases.json), it
accepts the valid plans and refuses the invalid ones with at least the reasons the case lists. A runner conforms when
its checker conforms and it keeps [the four rules](./index#the-four-rules) and the [steps](./steps), [proofs](./proofs) and [running](./running) of this specification.
