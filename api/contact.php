<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

require __DIR__ . '/config.php';
require __DIR__ . '/../vendor/autoload.php'; // PHPMailer via Composer

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function bad(int $code, string $msg){ http_response_code($code); echo json_encode(['error'=>$msg], JSON_UNESCAPED_UNICODE); exit; }
function ok(array $extra=[]){ echo json_encode(['ok'=>true]+$extra, JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') bad(405, 'Method not allowed');

$ct = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($ct, 'application/json') === false) bad(415, 'Content-Type deve ser application/json');

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) bad(400, 'JSON inválido');

$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$message = trim($data['message'] ?? '');

if (mb_strlen($name) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($message) < 12) {
  bad(400, 'Campos obrigatórios inválidos.');
}

$mail = new PHPMailer(true);
try {
  $mail->isSMTP();
  $mail->Host = SMTP_HOST;
  $mail->SMTPAuth = true;
  $mail->Username = SMTP_USER;
  $mail->Password = SMTP_PASS;
  $mail->Port = SMTP_PORT;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;

  $mail->CharSet = 'UTF-8';
  $mail->setFrom(FROM_EMAIL, FROM_NAME);
  $mail->addAddress(TO_EMAIL);
  $mail->addReplyTo($email, $name);
  $mail->Subject = "Novo contato: {$name}";
  $mail->Body = "Nome: {$name}\nE-mail: {$email}\nTelefone: {$phone}\n\nMensagem:\n{$message}\n";

  $mail->send();
  ok(['message'=>'Mensagem enviada com sucesso.']);
} catch (Exception $e) {
  error_log('[contact.php] ' . $e->getMessage());
  bad(500, 'Falha ao enviar e-mail.');
}
