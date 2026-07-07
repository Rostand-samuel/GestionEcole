import { useState, useEffect } from 'react';

const translations = {
    fr: {
        // Navigation / Rôles
        'Tableau de Bord': 'Tableau de Bord',
        'Administration': 'Administration',
        'Sections & Niveaux': 'Sections & Niveaux',
        'Classes': 'Classes',
        'Enseignants': 'Enseignants',
        'Élèves': 'Élèves',
        'Matières': 'Matières',
        'Emploi du Temps': 'Emploi du Temps',
        'Pédagogie': 'Pédagogie',
        'Saisie des Notes': 'Saisie des Notes',
        'Appel / Présences': 'Appel / Présences',
        'Discipline': 'Discipline',
        'Bulletins PDF': 'Bulletins PDF',
        'Bibliothèque': 'Bibliothèque',
        'Finances': 'Finances',
        'Tarifs Scolarité': 'Tarifs Scolarité',
        'Caisse / Journal': 'Caisse / Journal',
        'Suivi des Impayés': 'Suivi des Impayés',
        'Annonces': 'Annonces',
        'Mes Classes': 'Mes Classes',
        'Mes Notes': 'Mes Notes',
        'Faire l\'Appel': "Faire l'Appel",
        'Ma Famille': 'Ma Famille',
        'Message': 'Message',
        'Mon Profil': 'Mon Profil',
        'Se Déconnecter': 'Se Déconnecter',
        'Cantine Dashboard': 'Cantine Dashboard',
        'Pharmacie Dashboard': 'Pharmacie Dashboard',
        
        // General text
        'Rechercher': 'Rechercher',
        'Ajouter': 'Ajouter',
        'Modifier': 'Modifier',
        'Supprimer': 'Supprimer',
        'Enregistrer': 'Enregistrer',
        'Annuler': 'Annuler',
        'Statut': 'Statut',
        'Matricule': 'Matricule',
        'Classe': 'Classe',
        'Filtres': 'Filtres',
        'Actions': 'Actions',
        'Date': 'Date',
        'Description': 'Description',
        'Sexe': 'Sexe',
        'Adresse': 'Adresse',
        'Fichier': 'Fichier',
        'Titre': 'Titre',
        'Type': 'Type',
        'Optionnel': 'Optionnel',
        
        // Resources & Modules
        'Bibliothèque Numérique': 'Bibliothèque Numérique',
        'Anciens Sujets d\'Examens': 'Anciens Sujets d\'Examens',
        'Ouvrir': 'Ouvrir',
        'Enregistrer dans la bibliothèque': 'Enregistrer dans la bibliothèque',
        'Ajouter un sujet': 'Ajouter un sujet d\'examen',
        
        // Attendance
        'Présence des Enseignants': 'Présence des Enseignants',
        'Marquer la présence pour ce cours': 'Marquer la présence pour ce cours',
        'Présent': 'Présent',
        'Absent': 'Absent',
    },
    en: {
        // Navigation / Rôles
        'Tableau de Bord': 'Dashboard',
        'Administration': 'Administration',
        'Sections & Niveaux': 'Sections & Levels',
        'Classes': 'Classes',
        'Enseignants': 'Teachers',
        'Élèves': 'Students',
        'Matières': 'Subjects',
        'Emploi du Temps': 'Timetables',
        'Pédagogie': 'Pedagogy',
        'Saisie des Notes': 'Grades Input',
        'Appel / Présences': 'Roll Call / Attendance',
        'Discipline': 'Discipline',
        'Bulletins PDF': 'Report Cards PDF',
        'Bibliothèque': 'Library',
        'Finances': 'Finances',
        'Tarifs Scolarité': 'Tuition Fees',
        'Caisse / Journal': 'Cash / Journal',
        'Suivi des Impayés': 'Debtors Follow-up',
        'Annonces': 'Announcements',
        'Mes Classes': 'My Classes',
        'Mes Notes': 'My Grades',
        'Faire l\'Appel': 'Take Attendance',
        'Ma Famille': 'My Family',
        'Message': 'Message',
        'Mon Profil': 'My Profile',
        'Se Déconnecter': 'Log Out',
        'Cantine Dashboard': 'Canteen Dashboard',
        'Pharmacie Dashboard': 'Pharmacy Dashboard',
        
        // General text
        'Rechercher': 'Search',
        'Ajouter': 'Add',
        'Modifier': 'Edit',
        'Supprimer': 'Delete',
        'Enregistrer': 'Save',
        'Annuler': 'Cancel',
        'Statut': 'Status',
        'Matricule': 'Registration N°',
        'Classe': 'Class',
        'Filtres': 'Filters',
        'Actions': 'Actions',
        'Date': 'Date',
        'Description': 'Description',
        'Sexe': 'Gender',
        'Adresse': 'Address',
        'Fichier': 'File',
        'Titre': 'Title',
        'Type': 'Type',
        'Optionnel': 'Optional',
        
        // Resources & Modules
        'Bibliothèque Numérique': 'Digital Library',
        'Anciens Sujets d\'Examens': 'Past Exam Papers',
        'Ouvrir': 'Open',
        'Enregistrer dans la bibliothèque': 'Save to Library',
        'Ajouter un sujet': 'Add Exam Paper',
        
        // Attendance
        'Présence des Enseignants': 'Teacher Attendance',
        'Marquer la présence pour ce cours': 'Mark attendance for this session',
        'Présent': 'Present',
        'Absent': 'Absent',
    }
};

export function getLanguage() {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('lang') || 'fr';
    }
    return 'fr';
}

export function setLanguage(lang) {
    if (typeof window !== 'undefined') {
        localStorage.setItem('lang', lang);
        window.dispatchEvent(new Event('languageChange'));
    }
}

export function useTranslation() {
    const [lang, setLangState] = useState(getLanguage());

    useEffect(() => {
        const handleLangChange = () => {
            setLangState(getLanguage());
        };
        window.addEventListener('languageChange', handleLangChange);
        return () => window.removeEventListener('languageChange', handleLangChange);
    }, []);

    const t = (key) => {
        const dict = translations[lang] || translations['fr'];
        return dict[key] !== undefined ? dict[key] : key;
    };

    return { t, lang, changeLanguage: (l) => {
        setLanguage(l);
        window.location.reload();
    }};
}
