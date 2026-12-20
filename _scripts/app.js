import $ from 'jquery';
import 'what-input';
import 'foundation-sites/js/entries/plugins/foundation.responsiveToggle';

$(document).foundation();

const menu = $('#responsive-menu');
const toggle = $('[data-toggle="responsive-menu"]');

function syncMenuState() {
  toggle.attr('aria-expanded', menu.is(':visible') ? 'true' : 'false');
}

$('.title-bar').on('toggled.zf.responsiveToggle', syncMenuState);
$(window).on('changed.zf.mediaquery', syncMenuState);
syncMenuState();
