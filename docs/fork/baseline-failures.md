# Baseline failure investigation

## Controlled comparison

The upstream stable release, fork development branch, and audited upstream `develop` head were tested with the same CI harness and the same dependency inputs from upstream `develop` commit `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`. Runs used Ubuntu 24.04, Python 3.12, Node 24, the repository's frozen Yarn lockfile, the same backend system packages, and the same CI timezone configuration. The source trees compared were upstream `2.7.12` (`53a109d37087ebc96d10cb2dbcb05b62b338cd30`), fork `dev/modern-ui` (`41b04b77d004e7aa0145cbddbfe7e8d8d89764e8`), and upstream `develop` (`5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`).

The stable and fork trees each collected 1,352 tests and produced the same summary: 40 failed, 1,294 passed, and 18 skipped. The audited upstream `develop` tree collected the same 1,352 tests and passed 1,334 with the same 18 skipped. Matching counts were not treated as sufficient evidence: the failing test IDs and upstream changes were reviewed below. The controlled runs also passed dependency installation, Django system checks, frontend production build, and Docker image build where the application job reached those steps.

| Source tree | CI run | Result |
| --- | --- | --- |
| Upstream stable `2.7.12` | [52972492829](https://github.com/woobble/recipes/actions/runs/52972492829) (backend and Docker evidence); [52974068211](https://github.com/woobble/recipes/actions/runs/52974068211) (completed workflow validation after adding the full fork harness) | 40 failed, 1,294 passed, 18 skipped |
| Fork `dev/modern-ui` at `41b04b7` | [52972421197](https://github.com/woobble/recipes/actions/runs/52972421197) | 40 failed, 1,294 passed, 18 skipped |
| Upstream `develop` at `5fe79d4` | [52972496629](https://github.com/woobble/recipes/actions/runs/52972496629) (backend and Docker evidence); [52974071723](https://github.com/woobble/recipes/actions/runs/52974071723) (completed workflow validation after adding the full fork harness) | 1,334 passed, 18 skipped |

The first stable and upstream-develop dispatches copied only part of the fork workflow harness, so workflow validation failed on missing fork workflow paths. Their backend and Docker jobs are valid evidence; the follow-up runs use the complete harness. The fork-development run had the full workflow set. These are disposable comparison branches, not permanent development lines.

## Failure classification and upstream evidence

| Test(s) | Classification | Evidence and correction |
| --- | --- | --- |
| `cookbook/tests/api/test_api_cook_log.py::test_add[arg1]`; `cookbook/tests/api/test_api_view_log.py::test_add[arg1]` | Confirmed upstream application regression | Upstream PR #5004 commit `c82362c41f45f0384ad6d663c3effe290c934d22` corrected guest permissions for logging a cook or view of a recipe the guest can read. The correction retains recipe visibility and edit authorization boundaries. |
| `cookbook/tests/api/test_api_shopping_list_recipe.py::test_bulk_create_entries_food_default_shopping_lists`; `cookbook/tests/api/test_api_shopping_recipe.py::test_shopping_recipe_method[...]` (8 parameter cases), `test_shopping_recipe_mixed_authors`, `test_shopping_with_header_ingredient[recipe0]` | Confirmed upstream application regression | PR #5004 commit `8b22f0ac564d95e8eead21fcf40846df513deeb8` defaults omitted shopping-list IDs to an empty list. PR #5002 source commit `195dbebc63f5aaec8821be8dcc591072f228a0ea` passes selected ingredient IDs as a list and keeps request-space filtering and distinct results. |
| `cookbook/tests/api/test_api_recipe_book_entry.py::test_update[arg2]` | Confirmed upstream application regression | PR #5004 commit `a5f2e80b436a842b164291d0661ace4e25611b04` fixes partial updates of recipe-book entries. |
| `cookbook/tests/other/test_social_auth.py::test_adapter_local_signup_allowed_with_invite_token`, `test_adapter_local_signup_blocked_with_expired_invite`, `test_adapter_local_signup_blocked_with_invalid_token`, `test_invite_link_expired`, `test_invite_link_nonexistent_uuid` | Confirmed upstream application regression with authorization implications | PR #5004 commits `d282136e4d05ac4d531d72f37e2436faf4b39625` and `0299d36147e407dcb97c36cdb0665c57ded54173` validate invitations before redirecting and perform the valid invite lookup outside the active-space scope. These changes preserve invite validation and space isolation. |
| `cookbook/tests/views/test_views_general.py::test_setup[arg0]`, `[arg1]`, `[arg2]`, `[arg3]` | Confirmed upstream application regression | PR #5004 commit `5aeba74eb95158ef00286242702a7e4d49d3284c` uses the supported headless login path and removes the invalid reverse lookup for `account_login`. |
| `cookbook/tests/api/test_api_import_log.py::test_list_permission[arg1]`, `test_list_space`, `test_update[['g1_s1',403]]`, `test_update[['a1_s1',200]]`, `test_update[['g1_s2',403]]` | Outdated upstream test expectations | PR #5003 commits `10128d97e4e2ca39ab8ee95721421dbc6c501ce0` and `29e6869ee735bcad505a595fb18ce48e8e56cde9` align the tests with the implemented import-log visibility and creator-only update policy. The update does not loosen cross-space access. |
| `cookbook/tests/api/test_api_shopping_list_recipe.py::test_add[arg1]` | Outdated upstream test expectation | PR #5003 commit `eece4b4e948b654730f8819e3cd8f7c29fdff493` expects a guest to be denied when adding a recipe to the shopping list. The endpoint remains restricted. |
| `cookbook/tests/api/test_api_unit_conversion.py::test_add_duplicate` | Outdated upstream test fixture | PR #5003 commit `7a0e04f167c3dca2bb00666ae52fa4647a5705dd` uses nested objects by name across space boundaries rather than relying on an ID that is not valid in the active space. |
| `cookbook/tests/other/test_markdown_renderer.py::test_markdown_renderer` | Outdated upstream rendering fixture | PR #5003 commit `16ac7460068d7058e2538f6ee8fd64304da8a96d` updates the expected output for the current single Bleach sanitization pass. The HTML sanitizer itself was not weakened. |
| `cookbook/tests/other/test_image_processing.py::test_strip_image_meta_applies_exif_orientation` | Outdated upstream test input | PR #5003 commit `f6fc10e1a158ea5b4c862ed46dae5301de71bbef` passes an opened image object, matching the helper's current contract, instead of passing a `BytesIO` object. |
| `cookbook/tests/other/test_social_auth.py::test_adapter_social_signup_allowed_with_providers`, `test_adapter_oauth_callback_allowed`, `test_adapter_unknown_view_allowed`, `test_adapter_no_resolver_match` | Outdated upstream test expectations | PR #5003 commit `872632d0b9d309da84c04997da3372baa2744a57` aligns adapter tests with the configured signup gate and supported callback paths. This classification does not apply to invalid or expired invite tests listed above, which required application fixes. |
| `cookbook/tests/other/test_social_auth.py::test_invite_link_unauthenticated_redirects_to_signup`; `cookbook/tests/views/test_views_general.py::test_markdown_doc[arg0]` | Outdated upstream route/access expectation | PR #5003 commits `71b91058d3572d3f3615ac54160f472fc392d0cc` and `a1d2438c864df76875cd0ee4176d2c3ecfe1c0ee` update the expected headless signup route and the anonymous documentation redirect. |
| `cookbook/tests/api/test_api_meal_plan.py::test_auto_plan_or_mode`, `test_auto_plan_and_mode` | Environment-dependent test behavior | PR #5003 commit `06c43e0cbda3e7d91b7fecd44f42ec846658edec` makes the day-count assertion independent of a daylight-saving transition. It does not change planning behavior. |

Every baseline failure is accounted for by an upstream application fix or an upstream-supported test correction. No failure is classified as fork-specific, and no unresolved test failure remained on the backport candidate at the time of this report; the candidate's final CI run is recorded in the Goal 00b report.

## Collection and skipped tests

All three controlled source trees collected 1,352 cases. The stable/fork comparison had 40 failures, 1,294 passes, and 18 skips. Upstream `develop` had 1,334 passes and the same 18 skips. The skipped tests are unchanged from the baseline; CI output is the source of the individual skip reasons. The backport candidate is compared against these counts by its application workflow result before integration.

## Post-backport results

The dedicated backport candidate restored the full suite without removing tests or introducing skips:

| Source tree | CI run | Result |
| --- | --- | --- |
| Backport candidate | [52974697659](https://github.com/woobble/recipes/actions/runs/52974697659) | 1,334 passed, 18 skipped; Django checks, frontend build, Docker build, workflow validation passed |
| Final PR #7 integration head | [52977185177](https://github.com/woobble/recipes/actions/runs/52977185177), [52977187220](https://github.com/woobble/recipes/actions/runs/52977187220) | 1,334 passed, 18 skipped; all three protected checks passed |
| Promotion PR #9 head | [52978011587](https://github.com/woobble/recipes/actions/runs/52978011587), [52978101646](https://github.com/woobble/recipes/actions/runs/52978101646) | 1,334 passed, 18 skipped; `application`, `docker`, and `workflow-validation` passed |

Collection remained 1,352 tests before and after the fixes. The 18 skips are all PostgreSQL-only search tests; fork CI uses SQLite. `pytest -rs` reported `requires PostgreSQL` for each:

- `cookbook/tests/other/test_recipe_search_integration.py`: `test_food_trigram_finds_match`, `test_food_trigram_with_unaccent`, `test_keyword_trigram_finds_match`, `test_keyword_trigram_with_unaccent`, `test_unit_trigram_finds_match`, `test_unit_trigram_with_unaccent`.
- `cookbook/tests/other/test_recipe_search_text.py`: `test_icontains_with_unaccent`, `test_icontains_without_unaccent`, `test_fulltext_finds_recipe`, `test_fulltext_always_applies_unaccent`, `test_fulltext_score_annotation`, `test_trigram_finds_similar`, `test_trigram_finds_misspelled`, `test_trigram_no_match_on_garbage`, `test_trigram_score_annotation`, `test_fulltext_plus_trigram`, `test_trigram_similarity_annotation_name`, `test_icontains_plus_unaccent_plus_trigram`.

No new skip or xfail was introduced. The same 18 PostgreSQL-only skips were present in the stable and upstream `develop` comparisons.

## TypeScript diagnostics

`vue-tsc --build --noEmit` was run as an advisory step on the candidate and final PR head. It still reports existing diagnostics across generated model and route types, Vue component props, and plugin imports (about 1,166 diagnostic lines in roughly 94 files). No diagnostics were fixed as part of this stabilization task. The frozen Yarn install and production frontend build pass; `vue-tsc` does not replace the required production build.
