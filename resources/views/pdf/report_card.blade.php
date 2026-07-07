<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Bulletin de Notes – {{ $student->person->lastname }} {{ $student->person->firstname }}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 11px;
            color: #1a1a2e;
            background: #fff;
        }

        /* ── Header ── */
        .header {
            background: linear-gradient(135deg, #1a1a2e 0%, #9f2445 100%);
            color: white;
            padding: 18px 24px 14px;
            position: relative;
            overflow: hidden;
        }
        .header::after {
            content: '';
            position: absolute;
            top: -30px; right: -30px;
            width: 100px; height: 100px;
            border-radius: 50%;
            background: rgba(255,255,255,0.07);
        }
        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
        }
        .school-name {
            font-size: 20px;
            font-weight: 900;
            letter-spacing: 1px;
            text-transform: uppercase;
        }
        .school-sub {
            font-size: 9px;
            opacity: 0.8;
            margin-top: 3px;
        }
        .year-badge {
            background: rgba(255,255,255,0.15);
            border: 1px solid rgba(255,255,255,0.3);
            border-radius: 6px;
            padding: 5px 12px;
            font-size: 11px;
            font-weight: 700;
            text-align: center;
        }
        .bulletin-title {
            background: rgba(255,255,255,0.12);
            border-radius: 6px;
            padding: 8px 16px;
            text-align: center;
            font-size: 15px;
            font-weight: 900;
            letter-spacing: 2px;
            text-transform: uppercase;
            border: 1px solid rgba(255,255,255,0.2);
        }

        /* ── Student Info Box ── */
        .student-block {
            display: flex;
            margin: 14px 0;
            gap: 12px;
        }
        .info-box {
            flex: 1;
            border: 1.5px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px 14px;
        }
        .info-box h4 {
            font-size: 9px;
            font-weight: 900;
            text-transform: uppercase;
            color: #9f2445;
            letter-spacing: 1px;
            margin-bottom: 6px;
            border-bottom: 1px solid #f0d0d8;
            padding-bottom: 4px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 2px 0;
            font-size: 10.5px;
        }
        .info-label {
            color: #64748b;
            font-weight: 600;
        }
        .info-value {
            font-weight: 700;
            color: #1a1a2e;
        }

        /* ── Grades Table ── */
        .section-title {
            font-size: 10px;
            font-weight: 900;
            text-transform: uppercase;
            color: #9f2445;
            letter-spacing: 1px;
            margin: 14px 0 6px;
            padding-left: 4px;
            border-left: 3px solid #9f2445;
        }
        .grades-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
        }
        .grades-table th {
            background: #1a1a2e;
            color: white;
            padding: 7px 10px;
            text-align: center;
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .grades-table th.left { text-align: left; }
        .grades-table td {
            padding: 6px 10px;
            text-align: center;
            border-bottom: 1px solid #f1f5f9;
            font-size: 10.5px;
        }
        .grades-table td.subject-name {
            text-align: left;
            font-weight: 700;
            color: #1a1a2e;
        }
        .grades-table tr:nth-child(even) { background: #f8fafc; }
        .grade-cell {
            font-weight: 900;
            font-size: 13px;
        }
        .grade-good   { color: #16a34a; }
        .grade-medium { color: #d97706; }
        .grade-bad    { color: #dc2626; }
        .grade-na     { color: #94a3b8; font-size: 10px; font-weight: 400; }
        .coeff-badge {
            display: inline-block;
            background: #e2e8f0;
            color: #475569;
            border-radius: 4px;
            padding: 1px 6px;
            font-size: 9px;
            font-weight: 700;
        }

        /* ── Footer Summary ── */
        .footer-grid {
            display: flex;
            gap: 12px;
            margin-top: 8px;
        }
        .summary-box {
            flex: 1;
            border: 1.5px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px 14px;
        }
        .summary-box.highlight {
            background: linear-gradient(135deg, #fef9ee, #fef3c7);
            border-color: #fbbf24;
        }
        .summary-box h4 {
            font-size: 9px;
            font-weight: 900;
            text-transform: uppercase;
            color: #64748b;
            letter-spacing: 1px;
            margin-bottom: 6px;
        }
        .avg-number {
            font-size: 28px;
            font-weight: 900;
            line-height: 1;
        }
        .avg-number .avg-denom { font-size: 14px; color: #94a3b8; }
        .mention-text {
            font-size: 12px;
            font-weight: 700;
            color: #9f2445;
            margin-top: 4px;
        }
        .rank-text {
            font-size: 22px;
            font-weight: 900;
            color: #1a1a2e;
        }
        .rank-sub { font-size: 10px; color: #64748b; margin-top: 2px; }

        .sign-box {
            text-align: center;
            border: 1.5px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px 14px;
            width: 200px;
        }
        .sign-box p { font-size: 9.5px; }
        .sign-blank { height: 35px; border-bottom: 1px solid #cbd5e1; margin: 8px 0; }
        .stamp-line { font-size: 8px; color: #94a3b8; }

        .empty-notice {
            text-align: center;
            padding: 20px;
            color: #94a3b8;
            font-style: italic;
            font-size: 11px;
        }
    </style>
</head>
<body>

    {{-- ════ HEADER ════ --}}
    <div class="header">
        <div class="header-top">
            <div>
                <div class="school-name">SmartDigiSchool</div>
                <div class="school-sub">République du Cameroun – Ministère de l'Éducation de Base</div>
                <div class="school-sub">Yaoundé, Cameroun</div>
            </div>
            <div class="year-badge">
                Année Scolaire<br>
                <strong>{{ $current_year->libelle ?? '—' }}</strong>
            </div>
        </div>
        <div class="bulletin-title">📋 Bulletin de Notes – {{ mb_strtoupper($period_title) }}</div>
    </div>

    {{-- ════ STUDENT INFO ════ --}}
    <div class="student-block" style="margin: 14px 0;">
        <div class="info-box">
            <h4>Informations de l'Élève</h4>
            <div class="info-row">
                <span class="info-label">Nom(s) &amp; Prénom(s) :</span>
                <span class="info-value">{{ mb_strtoupper($student->person->lastname) }} {{ $student->person->firstname }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Matricule :</span>
                <span class="info-value">{{ $student->matricule }}</span>
            </div>
        </div>
        <div class="info-box">
            <h4>Informations Scolaires</h4>
            <div class="info-row">
                <span class="info-label">Classe :</span>
                <span class="info-value">{{ $student->currentClass->libelle ?? 'N/A' }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Effectif de la classe :</span>
                <span class="info-value">{{ $class_size ?? ($student->currentClass ? $student->currentClass->students()->count() : '—') }} élève(s)</span>
            </div>
        </div>
    </div>

    {{-- ════ GRADES TABLE ════ --}}
    <div class="section-title">Tableau des Notes par Matière</div>

    <table class="grades-table">
        <thead>
            <tr>
                <th class="left" style="width:35%">Matière</th>
                <th style="width:10%">Coeff.</th>
                <th style="width:14%">Note (/20)</th>
                <th style="width:14%">Note × Coeff.</th>
                <th style="width:13%">Cote</th>
                <th style="width:14%">Appréciation</th>
            </tr>
        </thead>
        <tbody>
            @forelse($grades as $grade)
            <tr>
                <td class="subject-name">{{ $grade->subject->libelle ?? 'Inconnue' }}</td>
                <td>
                    <span class="coeff-badge">×{{ $grade->subject->coefficient ?? 1 }}</span>
                </td>
                <td>
                    @if($grade->subject && $grade->subject->grading_type === 'numeric' && $grade->score_value !== null)
                        @php
                            $sv = $grade->score_value;
                            $cls = $sv >= 14 ? 'grade-good' : ($sv >= 10 ? 'grade-medium' : 'grade-bad');
                        @endphp
                        <span class="grade-cell {{ $cls }}">{{ $sv }}</span>
                    @else
                        <span class="grade-na">—</span>
                    @endif
                </td>
                <td>
                    @if($grade->subject && $grade->subject->grading_type === 'numeric' && $grade->score_value !== null)
                        @php $wt = round($grade->score_value * ($grade->subject->coefficient ?? 1), 2); @endphp
                        <span style="color:#475569; font-weight:600;">{{ $wt }}</span>
                    @else
                        <span class="grade-na">—</span>
                    @endif
                </td>
                <td>
                    @if($grade->subject && $grade->subject->grading_type === 'alpha')
                        <strong>{{ $grade->alpha_grade }}</strong>
                    @elseif($grade->subject && $grade->subject->grading_type === 'french')
                        <strong>{{ $grade->french_grade }}</strong>
                    @else
                        <span class="grade-na">—</span>
                    @endif
                </td>
                <td style="text-align:left; font-style:italic; color:#475569;">{{ $grade->appreciation ?? '—' }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="6" class="empty-notice">Aucune note enregistrée pour cette période.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    {{-- ════ FOOTER SUMMARY ════ --}}
    <div class="footer-grid">
        {{-- Average --}}
        @if($hasNumericGrades)
        <div class="summary-box highlight">
            <h4>Moyenne Générale</h4>
            <div class="avg-number">
                @php
                    $avgCls = $average >= 14 ? '#16a34a' : ($average >= 10 ? '#d97706' : '#dc2626');
                @endphp
                <span style="color: {{ $avgCls }}">{{ $average }}</span>
                <span class="avg-denom"> / 20</span>
            </div>
            @if($mention)
                <div class="mention-text">{{ $mention }}</div>
            @endif
        </div>
        @endif

        {{-- Rank --}}
        @if($rank !== null)
        <div class="summary-box">
            <h4>Rang dans la Classe</h4>
            <div class="rank-text">{{ $rank }}<sup>{{ $rank === 1 ? 'er' : 'ème' }}</sup></div>
            <div class="rank-sub">sur {{ $class_size }} élève(s) classé(s)</div>
        </div>
        @endif

        {{-- Tableau d'honneur & comportement --}}
        <div class="summary-box">
            <h4>Observations</h4>
            <p><strong>Tableau d'honneur :</strong> {{ $average >= 14 ? '✓ Oui' : 'Non' }}</p>
            <br>
            <p><strong>Comportement :</strong> _________________</p>
        </div>

        {{-- Signature --}}
        <div class="sign-box">
            <p>Fait à _____________, le {{ $date }}</p>
            <div class="sign-blank"></div>
            <p><strong>Le Directeur / La Directrice</strong></p>
            <p class="stamp-line">(Cachet et Signature)</p>
        </div>
    </div>

</body>
</html>
