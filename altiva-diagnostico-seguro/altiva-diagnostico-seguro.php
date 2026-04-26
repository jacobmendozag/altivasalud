<?php
/**
 * Plugin Name: Altiva Diagnóstico Seguro Médico
 * Plugin URI:  https://altivasalud.com
 * Description: Lead magnet interactivo — Diagnóstico de Seguro Médico Privado en España.
 * Version:     1.0.7
 * Author:      Altiva Salud
 * Author URI:  https://altivasalud.com
 * License:     GPL-2.0-or-later
 * Text Domain: altiva-diagnostico
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIGURACIÓN — edita únicamente esta sección antes de publicar
// ═══════════════════════════════════════════════════════════════════════════════

// Número de WhatsApp sin + ni espacios. Ejemplo: 34612345678
define( 'ALTIVA_DIAG_WHATSAPP_NUMBER', '34XXXXXXXXX' );

// URL completa de tu política de privacidad
define( 'ALTIVA_DIAG_PRIVACY_URL', 'https://altivasalud.com/politica-de-privacidad/' );

// Email donde recibirás una copia de cada diagnóstico enviado (respaldo)
define( 'ALTIVA_DIAG_NOTIFICATION_EMAIL', 'sandra@altivasalud.com' );

// Activar almacenamiento en base de datos WordPress (true/false)
define( 'ALTIVA_DIAG_SAVE_TO_DB', true );

// ═══════════════════════════════════════════════════════════════════════════════

define( 'ALTIVA_DIAG_VERSION', '1.0.7' );

class Altiva_Diagnostico {

    public static function init() {
        add_shortcode( 'diagnostico_altiva_salud', array( __CLASS__, 'render_shortcode' ) );

        // Punto 1: encolar en wp_enqueue_scripts detectando shortcode en contenido de la página
        add_action( 'wp_enqueue_scripts', array( __CLASS__, 'maybe_enqueue_assets' ) );

        // Respaldo AJAX (punto 9)
        add_action( 'wp_ajax_altiva_diag_submit',        array( __CLASS__, 'handle_ajax_submit' ) );
        add_action( 'wp_ajax_nopriv_altiva_diag_submit', array( __CLASS__, 'handle_ajax_submit' ) );

        register_activation_hook( __FILE__, array( __CLASS__, 'create_table' ) );
    }

    // Detecta si la página actual contiene el shortcode
    private static function page_has_shortcode() {
        global $post;
        return is_a( $post, 'WP_Post' ) &&
               has_shortcode( $post->post_content, 'diagnostico_altiva_salud' );
    }

    // Encola CSS y JS solo en páginas con el shortcode
    public static function maybe_enqueue_assets() {
        if ( ! self::page_has_shortcode() ) {
            return;
        }

        $plugin_url = plugin_dir_url( __FILE__ );
        $version    = ALTIVA_DIAG_VERSION;

        wp_enqueue_style(
            'altiva-diagnostico-css',
            $plugin_url . 'assets/diagnostico.css',
            array(),
            $version
        );

        wp_enqueue_script(
            'altiva-diagnostico-js',
            $plugin_url . 'assets/diagnostico.js',
            array(),
            $version,
            true
        );

        // Pasar ajaxurl y nonce al JS
        wp_localize_script( 'altiva-diagnostico-js', 'altivaDiagConfig', array(
            'ajaxurl' => admin_url( 'admin-ajax.php' ),
            'nonce'   => wp_create_nonce( 'altiva_diag_nonce' ),
        ) );
    }

    // Shortcode — punto 4: incluye iframe oculto como target del form
    public static function render_shortcode( $atts ) {
        ob_start();
        ?>
        <div id="altiva-diagnostico"
             data-whatsapp="<?php echo esc_attr( ALTIVA_DIAG_WHATSAPP_NUMBER ); ?>"
             data-privacy="<?php echo esc_url( ALTIVA_DIAG_PRIVACY_URL ); ?>"
             role="main"
             aria-label="Diagnóstico Altiva Salud de Seguro Médico Privado en España">
        </div>
        <iframe name="altiva-diag-target" id="altiva-diag-target"
                style="display:none;" aria-hidden="true"></iframe>
        <?php
        return ob_get_clean();
    }

    // Respaldo AJAX: almacena en BD y envía email (punto 9)
    public static function handle_ajax_submit() {
        if ( ! isset( $_POST['nonce'] ) ||
             ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nonce'] ) ), 'altiva_diag_nonce' ) ) {
            wp_send_json_error( 'Invalid nonce' );
        }

        $fields = array(
            'firstname','phone','email','city_or_province','preferred_contact_method',
            'preferred_language','insurance_profile','insurance_interest',
            'hospitalization_preference','service_payment_preference','dental_addon_interest',
            'people_to_insure','main_age_range','has_current_policy',
            'current_policy_renewal_window','current_insurer','budget_priority',
            'purchase_timeline','recommended_route','secondary_recommendations',
            'lead_score_altiva','diagnostic_summary','partner_id',
            'utm_source','utm_medium','utm_campaign','utm_content','landing_url',
            'privacy_consent','commercial_contact_consent'
        );

        $data = array();
        foreach ( $fields as $field ) {
            $data[ $field ] = isset( $_POST[ $field ] )
                ? sanitize_textarea_field( wp_unslash( $_POST[ $field ] ) )
                : '';
        }

        if ( ALTIVA_DIAG_SAVE_TO_DB ) {
            self::save_to_db( $data );
        }

        self::send_notification_email( $data );
        wp_send_json_success( 'ok' );
    }

    // Crear tabla en activación del plugin
    public static function create_table() {
        global $wpdb;
        $table   = $wpdb->prefix . 'altiva_diagnosticos';
        $charset = $wpdb->get_charset_collate();
        $sql     = "CREATE TABLE IF NOT EXISTS {$table} (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            firstname varchar(100),
            phone varchar(50),
            email varchar(150),
            city_or_province varchar(100),
            preferred_contact_method varchar(20),
            privacy_consent varchar(10),
            commercial_contact_consent varchar(10),
            preferred_language varchar(5),
            insurance_profile varchar(60),
            insurance_interest varchar(60),
            hospitalization_preference varchar(60),
            service_payment_preference varchar(30),
            dental_addon_interest varchar(30),
            people_to_insure varchar(10),
            main_age_range varchar(20),
            has_current_policy varchar(10),
            current_policy_renewal_window varchar(20),
            current_insurer varchar(50),
            budget_priority varchar(30),
            purchase_timeline varchar(20),
            recommended_route varchar(30),
            secondary_recommendations varchar(100),
            lead_score_altiva int(5),
            diagnostic_summary text,
            partner_id varchar(100),
            utm_source varchar(100),
            utm_medium varchar(100),
            utm_campaign varchar(100),
            utm_content varchar(100),
            landing_url text,
            PRIMARY KEY (id)
        ) {$charset};";
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        dbDelta( $sql );
    }

    private static function save_to_db( $data ) {
        global $wpdb;
        $table = $wpdb->prefix . 'altiva_diagnosticos';
        $wpdb->insert( $table, array(
            'firstname'                     => $data['firstname'],
            'phone'                         => $data['phone'],
            'email'                         => $data['email'],
            'city_or_province'              => $data['city_or_province'],
            'preferred_contact_method'      => $data['preferred_contact_method'],
            'privacy_consent'               => $data['privacy_consent'],
            'commercial_contact_consent'    => $data['commercial_contact_consent'],
            'preferred_language'            => $data['preferred_language'],
            'insurance_profile'             => $data['insurance_profile'],
            'insurance_interest'            => $data['insurance_interest'],
            'hospitalization_preference'    => $data['hospitalization_preference'],
            'service_payment_preference'    => $data['service_payment_preference'],
            'dental_addon_interest'         => $data['dental_addon_interest'],
            'people_to_insure'              => $data['people_to_insure'],
            'main_age_range'                => $data['main_age_range'],
            'has_current_policy'            => $data['has_current_policy'],
            'current_policy_renewal_window' => $data['current_policy_renewal_window'],
            'current_insurer'               => $data['current_insurer'],
            'budget_priority'               => $data['budget_priority'],
            'purchase_timeline'             => $data['purchase_timeline'],
            'recommended_route'             => $data['recommended_route'],
            'secondary_recommendations'     => $data['secondary_recommendations'],
            'lead_score_altiva'             => (int) $data['lead_score_altiva'],
            'diagnostic_summary'            => $data['diagnostic_summary'],
            'partner_id'                    => $data['partner_id'],
            'utm_source'                    => $data['utm_source'],
            'utm_medium'                    => $data['utm_medium'],
            'utm_campaign'                  => $data['utm_campaign'],
            'utm_content'                   => $data['utm_content'],
            'landing_url'                   => $data['landing_url'],
        ) );
    }

    private static function send_notification_email( $data ) {
        $to      = ALTIVA_DIAG_NOTIFICATION_EMAIL;
        $subject = '[Altiva Salud] Nuevo diagnóstico — ' . $data['firstname'] . ' · Score: ' . $data['lead_score_altiva'];
        $body    = "Nuevo diagnóstico completado.\n\n"
                 . "Nombre: {$data['firstname']}\n"
                 . "Teléfono: {$data['phone']}\n"
                 . "Email: {$data['email']}\n"
                 . "Ciudad: {$data['city_or_province']}\n"
                 . "Contacto preferido: {$data['preferred_contact_method']}\n\n"
                 . "Ruta recomendada: {$data['recommended_route']}\n"
                 . "Lead score: {$data['lead_score_altiva']}\n"
                 . "Partner: {$data['partner_id']}\n\n"
                 . "--- Diagnóstico completo ---\n\n"
                 . $data['diagnostic_summary'];
        wp_mail( $to, $subject, $body );
    }
}

Altiva_Diagnostico::init();
