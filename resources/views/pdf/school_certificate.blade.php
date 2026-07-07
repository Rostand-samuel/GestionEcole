<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 12px; color: #1e293b; margin: 0; padding: 40px; }
        .header { text-align: center; border-bottom: 3px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; }
        .school-name { font-size: 22px; font-weight: bold; color: #4f46e5; }
        .doc-title { font-size: 16px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin: 15px 0; color: #0f172a; }
        .subtitle { font-size: 11px; color: #64748b; }
        .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .info-row { display: flex; margin-bottom: 10px; }
        .info-label { font-weight: bold; width: 180px; color: #475569; }
        .info-value { flex: 1; color: #0f172a; }
        .stamp-area { margin-top: 40px; display: flex; justify-content: space-between; }
        .stamp-box { text-align: center; width: 45%; }
        .stamp-title { font-weight: bold; font-size: 11px; color: #475569; margin-bottom: 60px; }
        .stamp-line { border-top: 1px solid #cbd5e1; padding-top: 5px; font-size: 10px; color: #94a3b8; }
        .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(79, 70, 229, 0.05); font-weight: bold; z-index: -1; }
        .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        .badge { display: inline-block; background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: bold; }
    </style>
</head>
<body>
    <div class="watermark">OFFICIEL</div>

    <div class="header">
        <div class="school-name">🎓 SmartDigiSchool</div>
        <div style="font-size:11px; color:#64748b; margin-top:4px;">Système Intégré de Gestion Scolaire</div>
        <div class="doc-title">Certificat de Scolarité</div>
        <div class="subtitle">Année Académique {{ $currentYear->libelle ?? '—' }}</div>
    </div>

    <p style="text-align:center; color:#475569; margin-bottom:25px;">
        Nous soussignés, l'Administration de l'établissement <strong>SmartDigiSchool</strong>, certifions que l'élève dont le profil suit est bien inscrit(e) dans notre établissement pour l'année scolaire en cours.
    </p>

    <div class="info-box">
        <div class="info-row">
            <div class="info-label">Nom et Prénom :</div>
            <div class="info-value"><strong>{{ strtoupper($student->person->lastname) }} {{ $student->person->firstname }}</strong></div>
        </div>
        <div class="info-row">
            <div class="info-label">Matricule :</div>
            <div class="info-value"><span class="badge">{{ $student->matricule }}</span></div>
        </div>
        <div class="info-row">
            <div class="info-label">Classe :</div>
            <div class="info-value">{{ $student->current_class?->libelle ?? '—' }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Année scolaire :</div>
            <div class="info-value">{{ $currentYear->libelle ?? '—' }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Statut :</div>
            <div class="info-value">
                <span class="badge">{{ $student->is_enrolled ? 'Inscrit(e)' : 'Non inscrit(e)' }}</span>
            </div>
        </div>
        <div class="info-row">
            <div class="info-label">Date d'inscription :</div>
            <div class="info-value">{{ $student->enrollment_date ? \Carbon\Carbon::parse($student->enrollment_date)->format('d/m/Y') : '—' }}</div>
        </div>
    </div>

    <p style="color:#475569; font-size:11px; line-height:1.6;">
        Ce certificat est délivré à la demande de l'intéressé(e) pour servir et valoir ce que de droit.
    </p>

    <div class="stamp-area">
        <div class="stamp-box">
            <div class="stamp-title">Le Parent / Tuteur</div>
            <div class="stamp-line">Signature</div>
        </div>
        <div class="stamp-box">
            <div class="stamp-title">Le Directeur de l'Établissement</div>
            <div class="stamp-line">Cachet &amp; Signature</div>
        </div>
    </div>

    <div class="footer">
        Document généré le {{ $generatedAt }} via SmartDigiSchool — Ce certificat est authentique et vérifiable auprès de l'administration.
    </div>
</body>
</html>
