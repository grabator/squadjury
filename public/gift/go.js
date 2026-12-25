// tells the game whose gift page this was, e.g. /gift/#gw17/ndoye
location.replace('/gift/#' + location.pathname.replace(/^\/gift\/|\/$/g, ''));
