<?php
/**
 * お問い合わせフォームの受信処理(PHP 7.4 以上 / mbstring 必須)
 * 入力内容を検証し、MAIL_TO 宛にメールを送信して JSON を返します。
 */
declare(strict_types=1);

const MAIL_TO = 'info@hightechsystems.co.jp';
const MAIL_FROM = 'info@hightechsystems.co.jp'; // 送信元。公開サーバーから送信できる自社ドメインのアドレス
const ALLOWED_HOSTS = ['www.hightechsystems.co.jp', 'hightechsystems.co.jp'];
const RATE_LIMIT = 5;            // 同一IPからの送信上限
const RATE_WINDOW_SECONDS = 600; // 上限を数える期間(秒)

ini_set('display_errors', '0');

function respond(int $status, bool $ok): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(['ok' => $ok]);
    exit;
}

/** 1行の入力値を取得する(制御文字・改行を除去。不正な文字コードや配列は空文字扱い) */
function single_line(string $key): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return '';
    }
    return trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value));
}

/** 複数行の入力値を取得する(改行とタブ以外の制御文字を除去) */
function multi_line(string $key): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return '';
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    return trim((string) preg_replace('/[\x00-\x08\x0B-\x1F\x7F]+/u', '', $value));
}

/** 同一IPからの連続送信を制限する。IPはハッシュ化して保存する */
function within_rate_limit(): bool
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = sys_get_temp_dir() . '/hts_contact_' . hash('sha256', __FILE__ . $ip);
    $handle = @fopen($file, 'c+');
    if ($handle === false) {
        error_log('[contact] rate limit file is not writable');
        return true;
    }
    flock($handle, LOCK_EX);
    $now = time();
    $saved = json_decode((string) stream_get_contents($handle), true);
    $times = array_filter(is_array($saved) ? $saved : [], static function ($t) use ($now) {
        return is_int($t) && $t > $now - RATE_WINDOW_SECONDS;
    });
    $allowed = count($times) < RATE_LIMIT;
    if ($allowed) {
        $times[] = $now;
    }
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, (string) json_encode(array_values($times)));
    flock($handle, LOCK_UN);
    fclose($handle);
    return $allowed;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false);
}

// 他サイトからの送信を拒否
$originHost = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
if (!is_string($originHost) || !in_array(strtolower($originHost), ALLOWED_HOSTS, true)) {
    respond(403, false);
}

// 人には見えない入力欄に値があればスパムとみなして破棄
if (single_line('website') !== '') {
    respond(200, true);
}

$company = single_line('company');
$name = single_line('name');
$email = single_line('email');
$tel = single_line('tel');
$message = multi_line('message');
$telDigits = strlen((string) preg_replace('/\D/', '', $tel));

$valid = single_line('consent') !== ''
    && mb_strlen($company) <= 100
    && $name !== '' && mb_strlen($name) <= 60
    && strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false
    && ($tel === '' || (preg_match('/^[0-9+()\- ]{1,20}$/', $tel) === 1 && $telDigits >= 10 && $telDigits <= 15))
    && $message !== '' && mb_strlen($message) <= 3000;

if (!$valid) {
    respond(422, false);
}
if (!within_rate_limit()) {
    respond(429, false);
}

mb_language('uni');
mb_internal_encoding('UTF-8');

$body = implode("\n", [
    'Webサイトのお問い合わせフォームから送信されました。',
    '',
    '会社名:' . ($company !== '' ? $company : '(未入力)'),
    '氏名:' . $name,
    'メールアドレス:' . $email,
    '電話番号:' . ($tel !== '' ? $tel : '(未入力)'),
    '個人情報の取り扱い:同意済み',
    '',
    'お問い合わせ内容:',
    $message,
]);

$sent = mb_send_mail(
    MAIL_TO,
    '【お問い合わせ】' . mb_substr($name, 0, 30) . ' 様',
    $body,
    ['From' => MAIL_FROM, 'Reply-To' => $email],
    '-f' . MAIL_FROM
);

if (!$sent) {
    error_log('[contact] mb_send_mail failed');
    respond(500, false);
}
respond(200, true);
