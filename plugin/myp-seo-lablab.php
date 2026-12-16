<?php
/*
Plugin Name: M&P SEO LabLab (llms.txt, IndexNow, metas)
Description: Sirve /llms.txt y la clave IndexNow; meta descripción y Open Graph en portada, entradas y páginas; archivos de autor fuera de Google. Muller y Pérez, 26-11-2026 (v1.1 27-11-2026; v1.2 01-12-2026; v1.4 13-12-2026 llms.txt con página de jubilación; v1.5 15-12-2026 llms.txt con página de cierre de planta; v1.6 16-12-2026 verificación de Search Console (prefijo https://www.lablab.cl/) para enviar el sitemap y llms.txt con la página de outplacement para empresas y la guía de minería; reemplaza Hello Dolly).
Version: 1.6
Author: Muller y Pérez
*/
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'parse_request', function ( $wp ) {
	$r = isset( $wp->request ) ? trim( $wp->request, '/' ) : '';
	// v1.2 (01-12-2026): slugs antiguos cuyo _wp_old_slug apunta a un borrador consolidado.
	$myp_301 = array(
		'que-es-un-servicio-de-outplacement-y-que-ofrece-2' => '/outplacement-necesidad-2026/',
	);
	if ( isset( $myp_301[ $r ] ) ) {
		wp_redirect( home_url( $myp_301[ $r ] ), 301 );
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
- [Servicios para empresas](https://www.lablab.cl/servicios-para-empresas/): programas de outplacement personalizados por nivel (directores, gerentes, subgerentes, jefaturas, profesionales y analistas), programas masivos y de reestructuración (incluye apoyo el día de la desvinculación y capacitación a líderes para comunicarla), programa Retiro Activo, encuestas de onboarding y salida (HRVOX), coaching de carrera y programas de liderazgo.
- [Programas de preparación para la jubilación para empresas en Chile](https://www.lablab.cl/programas-preparacion-jubilacion-empresas-chile/): programa Retiro Activo de LabLab, lanzado en 2022 para apoyar los retiros voluntarios en las empresas; entrega herramientas y apoyo para evaluar, planificar, preparar y navegar la jubilación. Se cotiza en servicios para empresas o en contacto@lablab.cl.
- [Outplacement para cierres de planta en Chile](https://www.lablab.cl/outplacement-cierre-de-planta-chile/): programa masivo y de reestructuraciones de LabLab para acompañar la salida de todos los ex colaboradores en un cierre de planta; apoya a la empresa el día «D» y capacita a los líderes internos para comunicar la noticia. LabLab ha acompañado más de 15 reestructuraciones en Chile. Se cotiza en servicios para empresas o en contacto@lablab.cl.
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
- [Programa de retiro activo para empresas](https://www.lablab.cl/retiro-activo-programa-20260904/)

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
	if ( ! is_singular() ) {
		return '';
	}
	$fijas = array(
		96   => 'Programas de outplacement para empresas: por nivel de cargo, masivos y de reestructuración, Retiro Activo, encuestas de salida y coaching de carrera.',
		119  => 'Programas de outplacement para personas: Ejecutivo, Profesional y Preparación, con coaching individual, talleres y herramientas de IA para tu búsqueda.',
		179  => 'Conoce LabLab, consultora chilena de transiciones laborales: historia, principios, directorio y equipo de coaches senior.',
		1256 => 'Política de privacidad y uso de datos personales de LabLab.',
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
	if ( mb_strlen( $t ) > 158 ) {
		$t = wp_trim_words( $t, 24, '…' );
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
	$titulo = is_front_page() ? get_bloginfo( 'name' ) : single_post_title( '', false );
	$url    = is_front_page() ? home_url( '/' ) : get_permalink();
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
