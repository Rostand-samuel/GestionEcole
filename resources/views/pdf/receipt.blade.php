<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reçu de Paiement - {{ $payment->reference }}</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            font-size: 14px;
            color: #333;
            margin: 0;
            padding: 20px;
        }
        .receipt-container {
            border: 2px dashed #718096;
            padding: 30px;
            max-width: 600px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #2d3748;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .school-name {
            font-size: 24px;
            font-weight: 900;
            color: #2c5282;
            text-transform: uppercase;
        }
        .receipt-title {
            font-size: 20px;
            font-weight: bold;
            margin-top: 10px;
            background-color: #edf2f7;
            padding: 5px;
            display: inline-block;
        }
        .info-row {
            margin-bottom: 10px;
        }
        .info-label {
            font-weight: bold;
            display: inline-block;
            width: 150px;
        }
        .amount-box {
            background-color: #f0fff4;
            border: 2px solid #38a169;
            color: #276749;
            padding: 15px;
            text-align: center;
            font-size: 24px;
            font-weight: 900;
            margin: 20px 0;
        }
        .footer {
            margin-top: 40px;
            font-size: 12px;
            color: #718096;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
            display: flex;
            justify-content: space-between;
        }
        .signature {
            float: right;
            text-align: center;
            width: 200px;
            margin-top: 30px;
        }
    </style>
</head>
<body>

    <div class="receipt-container">
        <div class="header">
            <div class="school-name">SmartDigiSchool</div>
            <div>BP 1234, Yaoundé - Cameroun</div>
            <div class="receipt-title">REÇU DE CAISSE</div>
        </div>

        <div class="info-row">
            <span class="info-label">Reçu N° :</span>
            <strong>{{ $payment->reference }}</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Date & Heure :</span>
            {{ \Carbon\Carbon::parse($payment->payment_date)->format('d/m/Y à H\hi') }}
        </div>
        <div class="info-row">
            <span class="info-label">Parent :</span>
            <strong style="text-transform: uppercase;">{{ $parentName ?? 'N/A' }}</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Élève (Enfant) :</span>
            <span style="text-transform: uppercase; font-weight: bold;">
                {{ $payment->student->person->firstname }} {{ $payment->student->person->lastname }}
            </span>
            (Matricule: {{ $payment->student->matricule }})
        </div>
        <div class="info-row">
            <span class="info-label">Classe :</span>
            {{ $payment->student->currentClass->libelle ?? 'N/A' }}
        </div>
        <div class="info-row">
            <span class="info-label">Année Académique :</span>
            {{ $payment->student->academicYear->libelle ?? ($currentYear->libelle ?? 'En cours') }}
        </div>
        <div class="info-row">
            <span class="info-label">Type de Paiement :</span>
            <strong>{{ $payment->payment_type === 'inscription' ? "Frais d'inscription" : 'Frais de scolarité / Pension' }}</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Modalité :</span>
            <strong>{{ $payment->payment_mode === 'tranche' ? 'En tranche (Acompte)' : 'Paiement Total' }}</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Mode de Paiement :</span>
            @switch($payment->payment_method)
                @case('cash') Espèces @break
                @case('check') Chèque @break
                @case('bank_transfer') Virement / Mobile Money @break
                @case('online') En ligne @break
                @default Autre
            @endswitch
        </div>

        <div class="amount-box">
            MONTANT PAYÉ : {{ number_format($payment->amount_paid, 0, ',', ' ') }} FCFA
        </div>

        <div class="info-row" style="text-align: right;">
            <em>Le Reste à payer fera l'objet d'un suivi au sein de la direction.</em>
        </div>

        <div class="signature">
            <strong>Visa Caissier(e)</strong><br><br><br>
            {{ $payment->receiver->username ?? 'La Direction' }}
        </div>
        <br style="clear: both;" />

        <div class="footer">
            <span>SmartDigiSchool</span>
            <span>Document généré automatiquement le {{ now()->format('d/m/Y') }}</span>
        </div>
    </div>

</body>
</html>
