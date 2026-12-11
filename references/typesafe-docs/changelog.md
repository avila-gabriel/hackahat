# Model changelog
Source: https://docs.typesafe.ai/changelog

The principal changes in each Jev release.

Each entry lists what changed in a Jev release. For the models you can call today, their prices and context limits, see [Models](/models). For the shortcomings that remain, see [Model jaggedness](/model-jaggedness).

**Jev 1.14**

October 14, 2026

* Model ID `jev-1.14.0`.
* Better multilingual support.
* New [Box](/primitives/box) question type, which finds where something is in an image and answers with a bounding box. Box questions need Jev 1.14.
* [Images](/images) can go in the `state`, `instructions`, or `criteria` of a request. This also works on Jev 1.13.
* [Long context](/models#long-context) raises both context limits to 262k tokens for requests that send the long-context header. This also works on Jev 1.13.
