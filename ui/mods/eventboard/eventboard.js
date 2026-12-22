// Haunted Mayhem event panel.
//
// On the REWORKED main menu (feature/reworked_main_menu_layout) the left panel
// is a tabbed area (#left-panel-tabs with NEWS / RANKINGS). This mod injects a
// third tab — "HAUNTED MAYHEM" — next to them and shows the event content there.
//
// All behaviour is self-contained in this client mod: we never edit start.html /
// start.css and never touch the base UI's Knockout observables. Tab switching is
// driven purely by toggling a `hm-tab-active` class on #left-panel (see
// eventboard.css), so the native NEWS/RANKINGS bindings keep owning themselves.

(function () {
    var TAB_ID = "hm-event-tab-btn";
    var PANEL_ID = "hm-event-tab";
    var ACTIVE_CLASS = "hm-tab-active";
    var MENU_ID = "hm";   // identity used in the shared extMenuOpen handshake

    // Content shown inside the tab. (Previously container.html, inlined here so
    // there is no async load race against the tab injection.)
    var panelHtml =
        '<div class="hm-event-header">' +
        '    <img src="coui://ui/mods/eventboard/img/pa-tourney-king-bg.png" />' +
        '</div>' +
        '<div class="hm-event-body">' +
        '    <h1>Haunted Mayhem</h1>' +
        '    <h3>Welcome to the Haunted Realms!</h3>' +
        '    <p>Summon your courage (and friends) and join the battle! Command one of 60+ new cursed units and fight beneath the blood moon.</p>' +
        '    <p>Want to play but don\'t know how or need a teammate? Join the gamemode discord!</p>' +
        '    <p>Enjoying the gamemode and want to see more units and factions added to it? Donate to the Patreon</p>' +
        '    <div class="hm-button-set">' +
        '        <a href="#" onclick="openExternalLink(\'https://miro.com/app/board/uXjVJ77eN2U=/?share_link_id=611103631461\')" class="hm-button">Learn how to play</a>' +
        '        <a href="#" onclick="openExternalLink(\'https://discord.gg/4f2nqDkQz9\')" class="hm-button">Join the Haunted Discord</a>' +
        '        <a href="#" onclick="openExternalLink(\'https://www.patreon.com/hauntedmayhem\')" class="hm-button">Support us on Patreon</a>' +
        '    </div>' +
        '    <div class="hm-tagline">The Undead Await You!</div>' +
        '</div>';

    function activate() {
        var $panel = $("#" + PANEL_ID);
        if (!$panel.length) return;
        // Tell any other mod tabs to close, so only one custom tab is open.
        $(document).trigger("extMenuOpen", [MENU_ID]);
        $("#left-panel").addClass(ACTIVE_CLASS);
        $("#" + TAB_ID).addClass("left-tab-active");
    }

    function deactivate() {
        $("#left-panel").removeClass(ACTIVE_CLASS);
        $("#" + TAB_ID).removeClass("left-tab-active");
    }

    function build() {
        var $tabs = $("#left-panel-tabs");
        var $leftPanel = $("#left-panel");

        // Reworked-layout markers must be present; otherwise this build doesn't
        // apply (e.g. running on the old floating-panel layout).
        if (!$tabs.length || !$leftPanel.length) return false;

        // Already injected for this scene instance.
        if ($("#" + TAB_ID).length) {
            activate();
            return true;
        }

        // 1) Third tab, styled by the base .left-tab rules (auto-splits to 1/3).
        var $tab = $('<div class="left-tab btn_std_ix" id="' + TAB_ID + '">HAUNTED<br>MAYHEM</div>');
        $tab.on("click", function () {
            activate();
        });
        $tabs.append($tab);

        // 2) Content panel, inserted before the pinned footer so the footer stays put.
        var $panel = $('<div id="' + PANEL_ID + '"></div>').html(panelHtml);
        var $footer = $leftPanel.children("#left-panel-footer");
        if ($footer.length) {
            $panel.insertBefore($footer);
        } else {
            $leftPanel.append($panel);
        }

        // 3) Any native left-panel tab or social icon click leaves the HM tab.
        //    KO still owns those tabs' state; we only clear our own.
        $tabs.children(".left-tab").not("#" + TAB_ID).on("click", deactivate);
        $("#top-bar-social .social-btn").on("click", deactivate);

        // 4) Cooperate with other custom tabs: close when another one opens.
        $(document).off("extMenuOpen.hm").on("extMenuOpen.hm", function (e, id) {
            if (id !== MENU_ID) deactivate();
        });

        // 5) Open by default on every scene load.
        activate();
        return true;
    }

    // #left-panel-tabs may not exist yet when this script runs; poll briefly.
    if (!build()) {
        var tries = 0;
        var poll = setInterval(function () {
            if (build() || ++tries > 40) {
                clearInterval(poll);
            }
        }, 50);
    }
})();

// Opens an external link; called inline from the panel's buttons.
function openExternalLink(url) {
    engine.call('web.launchPage', url);
}
