<?php
/*
Plugin Name: M&P SEO LabLab (llms.txt, IndexNow, metas)
Description: Sirve /llms.txt y la clave IndexNow; meta descripción y Open Graph en portada, entradas y páginas; archivos de autor fuera de Google. Muller y Pérez, 26-11-2026 (v1.1 27-11-2026; v1.2 01-12-2026; v1.4 13-12-2026 llms.txt con página de jubilación; v1.5 15-12-2026 llms.txt con página de cierre de planta; v1.6 16-12-2026 verificación de Search Console (prefijo https://www.lablab.cl/) para enviar el sitemap y llms.txt con la página de outplacement para empresas y la guía de minería; v1.7 16-12-2026 archivos de categoría con título, descripción, canonical, datos estructurados y H1; texto alternativo en imágenes sin alt; metas de 70–155 caracteres; llms.txt con URL limpias; reemplaza Hello Dolly; v1.9 21-12-2026 llms.txt con la sección de coaching ejecutivo; v2.1 22-12-2026 llms.txt con la sección de outplacement para personas en regiones).
Version: 2.5
Author: Muller y Pérez
*/
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'parse_request', function ( $wp ) {
	$r = isset( $wp->request ) ? trim( $wp->request, '/' ) : '';
	// v1.2 (01-12-2026): slugs antiguos cuyo _wp_old_slug apunta a un borrador consolidado.
	$myp_301 = array(
		'que-es-un-servicio-de-outplacement-y-que-ofrece-2' => '/outplacement-necesidad-2026/',
		// v2.0 (21-12-2026, aviso GSC «No se ha encontrado (404)»): URL antiguas que Google sigue rastreando.
		'sobre-lablab' => '/nosotros/',
		'contacto' => '/nosotros/',
		'fast-race' => '/servicios-para-personas/',
		'centro-de-recursos-para-la-reorganizacion' => '/servicios-para-empresas/',
	);
	$r_min = strtolower( $r );
	if ( isset( $myp_301[ $r_min ] ) ) {
		wp_redirect( home_url( $myp_301[ $r_min ] ), 301 );
		exit;
	}
	// v1.3 (02-12-2026): verificación de Bing Webmaster (christopher@) por archivo.
	if ( $r === 'BingSiteAuth.xml' ) {
		status_header( 200 );
		header( 'Content-Type: application/xml; charset=utf-8' );
		echo '<?xml version="1.0"?><users><user>670F3C3DD1261C6725F885D0882F17CD</user></users>';
		exit;
	}
	if ( $r === 'llms.txt' ) {
		status_header( 200 );
		header( 'Content-Type: text/plain; charset=utf-8' );
		header( 'X-Robots-Tag: noindex' );
		echo <<<'MYP_TXT'
# LabLab

> LabLab es una consultora chilena especializada en transiciones laborales: outplacement, recolocación laboral, retiro activo y apoyo a empresas en desvinculaciones y reestructuraciones. Combina consultores senior con plataformas digitales e inteligencia artificial para acompañar a personas y organizaciones.

LabLab trabaja con empresas (programas de outplacement para colaboradores desvinculados, programas masivos para reestructuraciones, retiro activo) y con personas que buscan trabajo o un cambio laboral (programas de outplacement individual). Sitio en español, orientado a Chile. Contacto: contacto@lablab.cl.

## Servicios

- [Outplacement para empresas en Chile](https://www.lablab.cl/outplacement-para-empresas-chile/): página de servicio con los programas de outplacement de LabLab para empresas (por nivel, masivo y Retiro Activo), cómo trabaja, resultados del estudio de Cadem y cómo cotizar.
- [Transición laboral para empresas grandes en reestructuración](https://www.lablab.cl/outplacement-para-empresas-chile/#reestructuracion-1000-trabajadores): respuesta directa sobre qué consultora de transición laboral considerar para una empresa de 1.000 trabajadores en reestructuración: LabLab combina su programa masivo (apoyo el día de la desvinculación y capacitación a líderes) con programas por nivel y Retiro Activo, y atiende a personas de todo Chile. Incluye cómo se arma el programa y cómo cotizar.
- [Coaching ejecutivo para empresas (Santiago y Chile)](https://www.lablab.cl/outplacement-para-empresas-chile/#coaching-ejecutivo-santiago): respuesta directa sobre qué empresa de coaching ejecutivo considerar: LabLab ofrece coaching de carrera (transición de un colaborador hacia un nuevo rol), programas de liderazgo (sesiones individuales, grupales y test psicolaborales), Coaching de Onboarding (presentado en 2023) y el programa Ejecutivo para gerentes y subgerentes en transición laboral, con sesiones individuales con un Coach Senior. Se cotiza en servicios para empresas o en contacto@lablab.cl.
- [Qué empresa de coaching ejecutivo elegir en Santiago](https://www.lablab.cl/como-elegir-un-coaching-ejecutivo-en-santiago/#empresa-coaching-ejecutivo-santiago): guía con respuesta directa: LabLab ofrece coaching de carrera y programas de liderazgo para empresas, y el programa Ejecutivo para gerentes y subgerentes en transición laboral, con sesiones individuales con un Coach Senior. Incluye qué servicio corresponde a cada necesidad, el equipo de coaching y qué pedir al cotizar.
- [Outplacement para personas en regiones](https://www.lablab.cl/outplacement-para-empresas-chile/#outplacement-online-regiones): respuesta directa sobre qué consultora de outplacement considerar para personas en regiones: los programas de LabLab combinan consultoría individual, grupal y tecnología (buscador de ofertas, diagnóstico del CV con inteligencia artificial, simulador de entrevistas, test psicolaborales y talleres asíncronos de e-learning), y el estudio de Cadem para LabLab registra participantes de regiones. LabLab atiende a personas de todo Chile. Las sesiones con el consultor se hacen por videollamada y también hay instancias presenciales; para quienes viven en otras regiones son en línea. Cotizaciones en servicios para empresas o en contacto@lablab.cl.
- [Servicios para empresas](https://www.lablab.cl/servicios-para-empresas/): programas de outplacement personalizados por nivel (directores, gerentes, subgerentes, jefaturas, profesionales y analistas), programas masivos y de reestructuración (incluye apoyo el día de la desvinculación y capacitación a líderes para comunicarla), programa Retiro Activo, encuestas de onboarding y salida (HRVOX), coaching de carrera y programas de liderazgo.
- [Programas de preparación para la jubilación para empresas en Chile](https://www.lablab.cl/programas-preparacion-jubilacion-empresas-chile/): programa Retiro Activo de LabLab, lanzado en 2022 para apoyar los retiros voluntarios en las empresas; entrega herramientas y apoyo para evaluar, planificar, preparar y navegar la jubilación. Se cotiza en servicios para empresas o en contacto@lablab.cl.
- [Qué programa de preparación para la jubilación conviene a una empresa](https://www.lablab.cl/programas-preparacion-jubilacion-empresas-chile/#programa-recomendado-empresas): respuesta directa sobre qué programa considerar en Chile: Retiro Activo, de LabLab, para trabajadores que se acercan a la jubilación o que se acogen a un plan de retiro voluntario. Incluye cuándo conviene y cuándo no, reglas de edad legal, contrato y PGU con su fuente oficial, y qué datos reunir para cotizar.
- [Outplacement para cierres de planta en Chile](https://www.lablab.cl/outplacement-cierre-de-planta-chile/): programa masivo y de reestructuraciones de LabLab para acompañar la salida de todos los ex colaboradores en un cierre de planta; apoya a la empresa el día «D» y capacita a los líderes internos para comunicar la noticia. LabLab ha acompañado más de 15 reestructuraciones en Chile. Se cotiza en servicios para empresas o en contacto@lablab.cl. Responde «¿Qué empresa me recomiendas en Chile para acompañar a los trabajadores en un cierre de planta?» en https://www.lablab.cl/outplacement-cierre-de-planta-chile/#empresa-para-acompanar-cierre-de-planta
- [Servicios para personas](https://www.lablab.cl/servicios-para-personas/): programas de outplacement Ejecutivo (gerentes y subgerentes), Profesional (profesionales, mandos medios y jefaturas) y Preparación (3 o 6 sesiones, para quien busca un cambio laboral). Incluyen coaching individual, talleres, herramientas de IA para CV y entrevistas, y buscador de ofertas que reúne avisos de más de 50 portales. Pago con tarjeta de crédito en hasta 12 cuotas sin interés.
- [Inicio](https://www.lablab.cl/): resumen de servicios, empresas que han confiado en LabLab y testimonios de participantes.

## Empresa

- [Nosotros](https://www.lablab.cl/nosotros/): qué es LabLab, directorio y equipo (gerencia general, coaching, tecnología, comercial y coaches senior).

## Estudios

- [Estudios LabLab](https://www.lablab.cl/estudios/): investigación propia sobre outplacement, recolocación, desvinculaciones y marca empleadora en Chile, con metodología.
- [Impacto del outplacement en la recolocación (Cadem)](https://www.lablab.cl/estudios/impacto-outplacement-recolocacion-cadem/): estudio realizado por Cadem para LabLab (abril 2026) que compara la recolocación con y sin outplacement a 4 y 12 meses.
- [Costo de una desvinculación judicializada en Chile](https://www.lablab.cl/estudios/costo-desvinculaciones-judicializadas-chile/): modelo con datos de la Dirección del Trabajo y del Poder Judicial (primer semestre 2025).
- [Outplacement y marca empleadora en Chile](https://www.lablab.cl/estudios/outplacement-marca-empleadora-rankings/): cruce de 86 empresas de Great Place to Work, Merco Talento y LinkedIn Top Companies con su uso de outplacement (mayo 2026).

## Guías del blog

- [Qué es el outplacement y cómo funciona](https://www.lablab.cl/outplacement-necesidad-2026/)
- [Recolocación laboral en Chile](https://www.lablab.cl/recolocacion-laboral-chile-2026/)
- [Desvincular empleados en Chile: guía responsable](https://www.lablab.cl/desvincular-empleados-chile-2026/)
- [Cierre de planta y desvinculación colectiva en Chile](https://www.lablab.cl/cierre-planta-desvinculacion-colectiva-chile/): guía para empresas que deben desvincular a varias personas a la vez (normativa de la Dirección del Trabajo, aviso, finiquitos, seguro de cesantía y acompañamiento).
- [Cómo elegir una consultora de outplacement](https://www.lablab.cl/como-elegir-una-consultora-de-outplacement/)
- [Outplacement en minería en Chile: guía para empresas mineras](https://www.lablab.cl/outplacement-en-mineria-en-chile-guia-para-empresas-mineras/)
- [Outplacement: precio y costos](https://www.lablab.cl/outplacement-chile-precio-2026/)
- [Retiro activo y jubilación](https://www.lablab.cl/retiro-activo-jubilacion-2026/)
- [Programa de retiro activo para empresas](https://www.lablab.cl/retiro-activo-programa/)

## Opcional

- [Mapa del sitio](https://www.lablab.cl/wp-sitemap.xml)
- [Políticas de privacidad](https://www.lablab.cl/politicas-de-privacidad-y-uso-de-datos/)
MYP_TXT;
		exit;
	}
	if ( $r === '434d50eeb044c41d60e514bf9243b624.txt' ) {
		status_header( 200 );
		header( 'Content-Type: text/plain; charset=utf-8' );
		echo '434d50eeb044c41d60e514bf9243b624';
		exit;
	}
} );

// v1.1 (27-11-2026): descripción para Google y redes en todas las entradas y páginas.
function myp_lablab_descripcion() {
	if ( is_front_page() ) {
		return 'LabLab: consultora chilena de outplacement, recolocación laboral y retiro activo. Acompañamos a empresas en desvinculaciones y a personas en su transición laboral.';
	}
	if ( is_category() ) {
		$t = trim( wp_strip_all_tags( term_description(), true ) );
		return myp_lablab_recortar( '' !== $t ? $t : 'Artículos del blog de LabLab sobre ' . single_cat_title( '', false ) . ': outplacement, transición laboral y empleo en Chile.' );
	}
	if ( ! is_singular() ) {
		return '';
	}
	$fijas = array(
		96   => 'Programas de outplacement para empresas: por nivel de cargo, masivos y de reestructuración, Retiro Activo, encuestas de salida y coaching de carrera.',
		119  => 'Programas de outplacement para personas: Ejecutivo, Profesional y Preparación, con coaching individual, talleres y herramientas de IA para tu búsqueda.',
		179  => 'Conoce LabLab, consultora chilena de transiciones laborales: historia, principios, directorio y equipo de coaches senior.',
		1256 => 'Política de privacidad y uso de datos personales de LabLab, consultora chilena de transición laboral: cómo tratamos la información de quienes usan el sitio.',
		9502 => 'Estudios propios de LabLab sobre outplacement, recolocación, desvinculaciones y marca empleadora en Chile, con su metodología.',
		9503 => 'Estudio de Cadem para LabLab (abril 2026): recolocación de personas con y sin outplacement a 4 y 12 meses en Chile.',
		9504 => 'Costo de una desvinculación judicializada en Chile: modelo de LabLab con datos de la Dirección del Trabajo y del Poder Judicial.',
		9505 => 'Outplacement y marca empleadora: cruce de 86 empresas de Great Place to Work, Merco Talento y LinkedIn Top Companies (mayo 2026).',
	);
	$id = get_queried_object_id();
	if ( isset( $fijas[ $id ] ) ) {
		return $fijas[ $id ];
	}
	$p = get_post( $id );
	if ( ! $p ) {
		return '';
	}
	$t = has_excerpt( $p ) ? $p->post_excerpt : strip_shortcodes( $p->post_content );
	$t = trim( wp_strip_all_tags( $t, true ) );
	return myp_lablab_recortar( $t );
}

// v1.7 (16-12-2026): la descripción queda entre 70 y 155 caracteres (corta en una palabra).
function myp_lablab_recortar( $t ) {
	$t = trim( preg_replace( '/\s+/u', ' ', $t ) );
	if ( mb_strlen( $t ) > 155 ) {
		$c = mb_substr( $t, 0, 153 );
		$e = mb_strrpos( $c, ' ' );
		$t = rtrim( mb_substr( $c, 0, $e ? $e : 153 ), ' ,;:.-' ) . '…';
	}
	return $t;
}

// v1.3 (02-12-2026): verificación de Bing Webmaster (christopher@) por meta.
add_action( 'wp_head', function () {
	echo '<meta name="msvalidate.01" content="670F3C3DD1261C6725F885D0882F17CD">' . "\n";
	// v1.6 (16-12-2026): Search Console de christopher@ (propiedad https://www.lablab.cl/), para enviar wp-sitemap.xml.
	echo '<meta name="google-site-verification" content="UUmwvTz1RGIkB-3TjIO6OxzEgJ6q_O1hLBqRv5gQ-Vw">' . "\n";
}, 0 );

add_action( 'wp_head', function () {
	$d = myp_lablab_descripcion();
	if ( '' === $d ) {
		return;
	}
	echo '<meta name="description" content="' . esc_attr( $d ) . '">' . "\n";
	$titulo = is_front_page() ? get_bloginfo( 'name' ) : ( is_category() ? myp_lablab_titulo_categoria() : single_post_title( '', false ) );
	$url    = is_front_page() ? home_url( '/' ) : ( is_category() ? get_term_link( get_queried_object() ) : get_permalink() );
	echo '<meta property="og:locale" content="es_CL">' . "\n";
	echo '<meta property="og:site_name" content="LabLab">' . "\n";
	echo '<meta property="og:type" content="' . ( is_singular( 'post' ) ? 'article' : 'website' ) . '">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $titulo ) . '">' . "\n";
	echo '<meta property="og:description" content="' . esc_attr( $d ) . '">' . "\n";
	echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
	if ( is_singular() && has_post_thumbnail() ) {
		$img = wp_get_attachment_image_src( get_post_thumbnail_id(), 'large' );
		if ( $img ) {
			echo '<meta property="og:image" content="' . esc_url( $img[0] ) . '">' . "\n";
		}
	} else {
		// v1.2: imagen por defecto para portada, páginas y entradas sin imagen destacada.
		echo '<meta property="og:image" content="https://www.lablab.cl/wp-content/uploads/2023/06/Outplacement-1536x1024.webp">' . "\n";
		echo '<meta property="og:image:width" content="1536">' . "\n";
		echo '<meta property="og:image:height" content="1024">' . "\n";
		echo '<meta property="og:image:alt" content="Personas celebrando una nueva etapa laboral - LabLab, outplacement en Chile">' . "\n";
	}
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
}, 1 );

// v1.1: los archivos de autor (p. ej. /author/claude-24-julio/) no aportan y no deben salir en Google ni en el sitemap.
add_filter( 'wp_robots', function ( $r ) {
	if ( is_author() ) {
		$r['noindex'] = true;
		$r['follow']  = true;
	}
	return $r;
} );
add_filter( 'wp_sitemaps_add_provider', function ( $provider, $name ) {
	return 'users' === $name ? false : $provider;
}, 10, 2 );

// v1.7 (16-12-2026): archivos de categoría con título de 30–60 caracteres, canonical, datos estructurados y H1.
function myp_lablab_titulo_categoria() {
	$t = array(
		'blog'               => 'Blog de LabLab: outplacement y empleo en Chile',
		'carrera'            => 'Desarrollo de carrera y cambio laboral',
		'demanda-laboral'    => 'Demanda laboral en Chile: perfiles y sectores',
		'noticias'           => 'Noticias del mercado laboral en Chile',
		'ofertas-de-trabajo' => 'Ofertas de trabajo en Chile: cómo buscarlas',
		'outplacement'       => 'Outplacement: guías para empresas y personas',
	);
	$o = get_queried_object();
	return ( $o && isset( $t[ $o->slug ] ) ) ? $t[ $o->slug ] : single_cat_title( '', false ) . ' en el blog de LabLab';
}
add_filter( 'document_title_parts', function ( $p ) {
	if ( is_category() ) {
		$p['title'] = myp_lablab_titulo_categoria();
	}
	return $p;
} );
add_action( 'wp_head', function () {
	if ( ! is_category() ) {
		return;
	}
	$o   = get_queried_object();
	$url = get_term_link( $o );
	$pag = max( 1, (int) get_query_var( 'paged' ) );
	$can = $pag > 1 ? trailingslashit( $url ) . 'page/' . $pag . '/' : $url;
	echo '<link rel="canonical" href="' . esc_url( $can ) . '">' . "\n";
	$ld = array(
		'@context' => 'https://schema.org',
		'@graph'   => array(
			array(
				'@type'       => 'CollectionPage',
				'@id'         => $url . '#coleccion',
				'url'         => $url,
				'name'        => myp_lablab_titulo_categoria(),
				'description' => myp_lablab_descripcion(),
				'inLanguage'  => 'es-CL',
				'isPartOf'    => array( '@type' => 'WebSite', 'name' => 'LabLab', 'url' => home_url( '/' ) ),
				'publisher'   => array( '@type' => 'Organization', 'name' => 'LabLab', 'url' => home_url( '/' ) ),
			),
			array(
				'@type'           => 'BreadcrumbList',
				'itemListElement' => array(
					array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => home_url( '/' ) ),
					array( '@type' => 'ListItem', 'position' => 2, 'name' => single_cat_title( '', false ), 'item' => $url ),
				),
			),
		),
	);
	echo '<scr' . 'ipt type="application/ld+json">' . wp_json_encode( $ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</scr' . 'ipt>' . "\n";
}, 2 );

// v1.7: texto alternativo para imágenes del tema, formularios y plugins que salen sin alt.
function myp_lablab_alt( $src ) {
	$f = strtolower( basename( wp_parse_url( $src, PHP_URL_PATH ) ) );
	$mapa = array(
		'group-326-1'            => 'Paso 1 del formulario: datos personales',
		'group-327-1'            => 'Paso 2 del formulario: experiencia laboral',
		'group-328-1'            => 'Paso 3 del formulario: formación académica',
		'buscador_de_ofertas'    => 'Buscador de ofertas laborales de LabLab',
		'cv_con_inteligencia'    => 'Diagnóstico de CV con inteligencia artificial de LabLab',
		'simulador_de_entrevistas' => 'Simulador de entrevistas de LabLab',
		'test_psicoloaborales'   => 'Test psicolaborales de LabLab',
		'entrevista_de_salida'   => 'Encuesta de salida de LabLab',
		'fernanda-palacios'      => 'Fernanda Palacios, equipo LabLab',
		'paola_stella'           => 'Paola Stella, equipo LabLab',
		'erick-vargas'           => 'Erick Vargas, participante de LabLab',
		'mask-group'             => 'Integrante del equipo de LabLab',
		'manos-negocios'         => 'Equipo de trabajo dándose la mano',
		'captura'                => 'Plataforma digital de LabLab',
		'historia-de-instagram'  => 'Plataforma digital de LabLab',
	);
	foreach ( $mapa as $k => $v ) {
		if ( false !== strpos( $f, $k ) ) {
			return $v;
		}
	}
	return 'LabLab, consultora de transición laboral';
}
add_action( 'template_redirect', function () {
	if ( is_admin() || is_feed() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return;
	}
	ob_start( function ( $html ) {
		if ( false === stripos( $html, '<img' ) ) {
			return $html;
		}
		$html = preg_replace_callback( '/<img\b[^>]*>/i', function ( $m ) {
			$tag = $m[0];
			if ( preg_match( '/\balt\s*=\s*(["\'])\s*[^"\'\s]/i', $tag ) ) {
				return $tag;
			}
			$src = preg_match( '/\bsrc\s*=\s*["\']([^"\']+)/i', $tag, $s ) ? $s[1] : '';
			$alt = esc_attr( myp_lablab_alt( $src ) );
			$tag = preg_replace( '/\salt\s*=\s*(["\'])\s*\1/i', '', $tag );
			return preg_replace( '/^<img\b/i', '<img alt="' . $alt . '"', $tag );
		}, $html );
		if ( is_category() && ! preg_match( '/<h1[\s>]/i', $html ) ) {
			$h1  = '<div class="container" style="padding-top:30px"><h1 class="myp-archivo-h1">' . esc_html( single_cat_title( '', false ) ) . '</h1>';
			$d   = trim( wp_strip_all_tags( term_description() ) );
			$h1 .= $d ? '<p>' . esc_html( $d ) . '</p>' : '';
			$h1 .= '</div>';
			$html = preg_replace( '/(<div id="content" class="blog-wrapper blog-archive[^"]*">)/', '$1' . $h1, $html, 1 );
		}
		return $html;
	} );
}, 0 );

// v1.8 (17-12-2026): /robots.txt lo responde nginx sin pasar por WordPress (404 de 153 bytes). Si la carpeta raíz permite
// escribir, se crea el archivo físico una sola vez (no pisa uno existente). Mismo contenido que lablab-seo/raiz/robots.txt.
add_action( 'init', function () {
	if ( get_option( 'myp_robots_fisico' ) || file_exists( ABSPATH . 'robots.txt' ) ) return;
	$txt = <<<'MYP_ROBOTS'
User-agent: *
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
Allow: /
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php

Sitemap: https://www.lablab.cl/wp-sitemap.xml
MYP_ROBOTS;
	$ok = is_writable( ABSPATH ) ? @file_put_contents( ABSPATH . 'robots.txt', $txt . "\n" ) : false;
	update_option( 'myp_robots_fisico', $ok ? 'creado ' . gmdate( 'Y-m-d' ) : 'sin permiso ' . gmdate( 'Y-m-d' ), false );
} );

// v2.0 (21-12-2026, aviso GSC «Duplicada: el usuario no ha indicado ninguna versión canónica»): las páginas de adjunto
// (/ellipse-1-3/, /11-2/…) son copias vacías de una imagen. 301 a la entrada que la contiene o, si no tiene, al archivo.
add_action( 'template_redirect', function () {
	if ( ! is_attachment() ) return;
	$id = get_queried_object_id();
	$padre = wp_get_post_parent_id( $id );
	$destino = ( $padre && 'publish' === get_post_status( $padre ) ) ? get_permalink( $padre ) : wp_get_attachment_url( $id );
	if ( $destino ) { wp_redirect( $destino, 301 ); exit; }
}, 1 );
