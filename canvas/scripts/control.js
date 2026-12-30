var Ucren = require( "lib/ucren" );
var knife = require( "object/knife" );
var message = require( "message" );
var state = require( "state" );

var canvasLeft, canvasTop, canvasScale;

canvasLeft = canvasTop = 0;
canvasScale = 1;

exports.init = function(){
	this.fixCanvasPos();
	this.installDragger();
	this.installClicker();
	this.installFullscreen();
};

exports.installDragger = function(){
    var dragger = new Ucren.BasicDrag({ type: "calc" });

    dragger.on( "returnValue", function( dx, dy, x, y, kf ){
    	if( kf = knife.through( ( x - canvasLeft ) / canvasScale, ( y - canvasTop ) / canvasScale ) )
            message.postMessage( kf, "slice" );
    });

    dragger.on( "startDrag", function(){
        knife.newKnife();
    });

    dragger.bind( document.documentElement );
};

exports.installClicker = function(){
    Ucren.addEvent( document, "click", function(){
        if( state( "click-enable" ).ison() )
        	message.postMessage( "click" );
    });
};

exports.installFullscreen = function(){
	var btn = document.getElementById( "fullscreen-btn" );
	if( !btn ) return;

	var stop = function( e ){
		e = e || window.event;
		if( e.stopPropagation ) e.stopPropagation();
		else e.cancelBubble = true;
	};

	Ucren.addEvent( btn, "mousedown", stop );
	Ucren.addEvent( btn, "touchstart", stop );
	Ucren.addEvent( btn, "click", function( e ){
		stop( e );
		var de = document.documentElement;
		if( !document.fullscreenElement && !document.webkitFullscreenElement ){
			if( de.requestFullscreen ) de.requestFullscreen();
			else if( de.webkitRequestFullscreen ) de.webkitRequestFullscreen();
		}else{
			if( document.exitFullscreen ) document.exitFullscreen();
			else if( document.webkitExitFullscreen ) document.webkitExitFullscreen();
		}
	});
};

exports.fixCanvasPos = function(){
	var de = document.documentElement;
	var extra = document.getElementById( "extra" );
	var view = document.getElementById( "view" );

	var fix = function( e ){
	    var w = de.clientWidth || window.innerWidth;
	    var h = de.clientHeight || window.innerHeight;
	    canvasScale = Math.min( w / 640, h / 480 ) || 1;
	    canvasLeft = ( w - 640 * canvasScale ) / 2;
	    canvasTop = ( h - 480 * canvasScale ) / 2;
	    var tf = "translate(-50%, -50%) scale(" + canvasScale + ")";
	    if( extra ) extra.style.transform = tf;
	    if( view ) view.style.transform = tf;
	};

	fix();

	Ucren.addEvent( window, "resize", fix );
	Ucren.addEvent( document, "fullscreenchange", fix );
	Ucren.addEvent( document, "webkitfullscreenchange", fix );
};