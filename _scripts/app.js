import $ from 'jquery';
import 'what-input';
import 'foundation-sites';

$(document).foundation();

var menu = $('#responsive-menu');
var toggle = $('[data-toggle="responsive-menu"]');

function syncMenuState() {
  toggle.attr('aria-expanded', menu.is(':visible') ? 'true' : 'false');
}

$('.title-bar').on('toggled.zf.responsiveToggle', syncMenuState);
$(window).on('changed.zf.mediaquery', syncMenuState);
syncMenuState();
