"""With the geolocation script now from C-S-S, a location request still shows the sheet and Never Allow still denies.

C-S-S PR 3180, apple-browsers PR 7870.

Before: the app injects its own geolocation script, which gives the page `sitePermissionsGeolocation*` message handlers.
After: the C-S-S `sitePermissionsGeolocation` feature handles the request and those native handlers are gone.
The allow path is not proven: the iOS simulator may never deliver a location fix.
"""
from verify_ios import steps

DEVICES = ["iphone"]

NATIVE_HANDLERS_JS = (
    "return ['sitePermissionsGeolocation', 'sitePermissionsGeolocationWatch']"
    ".filter(name => globalThis.webkit?.messageHandlers?.[name]).join(',') || 'none'"
)


def run(ios):
    steps.reset_location_permission(ios)
    steps.set_simulated_location(ios, 52.52, 13.405)
    steps.fresh_start(ios)
    steps.open_fixture(ios, ios.token("css3180"))

    native_handlers = ios.eval(NATIVE_HANDLERS_JS)
    ios.note(f"native geolocation handlers visible to the page: {native_handlers}")
    with ios.on_base("fail"):
        ios.check("the app's own geolocation script is not injected", native_handlers == "none", native_handlers)

    ios.tap('role=button label="ask for location"')
    ios.expect_web_text("#geo-result", "asking", 4)
    ios.expect_visible("id=SitePermissions.Dialog", 6)
    ios.shot("site-permission")
    ios.tap("id=SitePermissions.Dialog.NeverAllow")
    ios.expect_no_alert(within=3)
    ios.expect_web_text("#geo-result", "denied", 16)
    ios.shot("denied")
    ios.unverified("allow path", "the iOS simulator may never deliver a location fix (geolocation error 3)")
