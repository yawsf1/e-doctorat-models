package ma.edoct.controller;

import ma.edoct.model.*;
import ma.edoct.repository.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/candidat")
public class ApiCandidatController {
    private final CandidatRepository candidatRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final DiplomeRepository diplomeRepository;
    private final CandidatureRepository candidatureRepository;
    private final SujetRepository sujetRepository;
    private final NotificationRepository notificationRepository;

    public ApiCandidatController(CandidatRepository candidatRepository,
                                 UtilisateurRepository utilisateurRepository,
                                 DiplomeRepository diplomeRepository,
                                 CandidatureRepository candidatureRepository,
                                 SujetRepository sujetRepository,
                                 NotificationRepository notificationRepository) {
        this.candidatRepository = candidatRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.diplomeRepository = diplomeRepository;
        this.candidatureRepository = candidatureRepository;
        this.sujetRepository = sujetRepository;
        this.notificationRepository = notificationRepository;
    }

    private Candidat current(Authentication auth) {
        Utilisateur u = utilisateurRepository.findByUsername(auth.getName());
        if (u == null && auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User oauthUser) {
            String email = oauthUser.getAttribute("email");
            if (email != null) u = utilisateurRepository.findByUsername(email);
        }
        if (u == null) throw new IllegalArgumentException("Utilisateur introuvable");
        Candidat c = candidatRepository.findByUserId(u.id);
        if (c == null) throw new IllegalArgumentException("Profil candidat introuvable");
        return c;
    }

    @GetMapping("/me")
    public Candidat me(Authentication auth) { return current(auth); }

    @PutMapping("/me")
    public Candidat update(Authentication auth, @RequestBody Candidat body) {
        Candidat c = current(auth);
        c.cne = body.cne; c.cin = body.cin; c.nomCandidatAr = body.nomCandidatAr;
        c.prenomCandidatAr = body.prenomCandidatAr; c.adresse = body.adresse;
        c.adresseAr = body.adresseAr; c.sexe = body.sexe; c.villeDeNaissance = body.villeDeNaissance;
        c.villeDeNaissanceAr = body.villeDeNaissanceAr; c.ville = body.ville;
        c.dateDeNaissance = body.dateDeNaissance; c.typeDeHandiCape = body.typeDeHandiCape;
        c.academie = body.academie; c.telCandidat = body.telCandidat; c.pathCv = body.pathCv;
        c.pathPhoto = body.pathPhoto; c.situationFamiliale = body.situationFamiliale;
        c.fonctionaire = body.fonctionaire;
        if (body.paysId != null) c.paysId = body.paysId;
        return candidatRepository.save(c);
    }

    @GetMapping("/diplomes")
    public List<Diplome> diplomes(Authentication auth) { return diplomeRepository.findByCandidatId(current(auth).id); }

    @PostMapping("/diplomes")
    public Diplome addDiplome(Authentication auth, @RequestBody Diplome d) {
        d.candidatId = current(auth).id;
        d.id = null;
        return diplomeRepository.save(d);
    }

    @DeleteMapping("/diplomes/{id}")
    public void deleteDiplome(Authentication auth, @PathVariable Long id) {
        Diplome d = diplomeRepository.findById(id).orElseThrow();
        if (!d.candidatId.equals(current(auth).id)) throw new IllegalArgumentException("Accès refusé");
        diplomeRepository.delete(d);
    }

    @GetMapping("/sujets")
    public List<Sujet> sujets() { return sujetRepository.findAll().stream().filter(Sujet::isPublier).toList(); }

    @GetMapping("/postulations")
    public List<java.util.Map<String, Object>> postulations(Authentication auth) {
        return candidatureRepository.findByCandidat_Id(current(auth).id).stream().map(c -> {
            java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("sujetId", c.getSujetId());
            m.put("sujetTitre", c.getSujet() != null ? c.getSujet().getTitre() : null);
            m.put("pathFile", c.getPathFile());
            m.put("valider", false);
            return m;
        }).toList();
    }

    @PostMapping("/postulations")
    public java.util.Map<String, Object> postuler(Authentication auth, @RequestBody java.util.Map<String, Object> body) {
        Candidat c = current(auth);
        Long sujetId = Long.valueOf(body.get("sujetId").toString());
        String pathFile = body.get("pathFile") == null ? null : body.get("pathFile").toString();
        List<Candidature> existing = candidatureRepository.findByCandidat_Id(c.id);
        if (existing.size() >= 3) {
            throw new IllegalArgumentException("Maximum 3 sujets");
        }
        boolean deja = existing.stream().anyMatch(x -> sujetId.equals(x.getSujetId()));
        if (deja) {
            throw new IllegalArgumentException("Vous avez déjà postulé à ce sujet");
        }
        Sujet sujet = sujetRepository.findById(sujetId).orElseThrow();
        Candidature saved = candidatureRepository.save(new Candidature(c, sujet, pathFile));
        java.util.Map<String, Object> m = new java.util.LinkedHashMap<>();
        m.put("id", saved.getId());
        m.put("sujetId", saved.getSujetId());
        m.put("sujetTitre", sujet.getTitre());
        m.put("pathFile", saved.getPathFile());
        m.put("valider", false);
        return m;
    }

    @DeleteMapping("/postulations/{id}")
    public void deletePostulation(Authentication auth, @PathVariable Long id) {
        Candidat me = current(auth);
        boolean mine = candidatureRepository.findByCandidat_Id(me.id).stream().anyMatch(x -> id.equals(x.getId()));
        if (!mine) throw new IllegalArgumentException("Accès refusé");
        candidatureRepository.deleteById(id);
    }

    @GetMapping("/notifications")
    public List<NotificationCandidat> notifications(Authentication auth) {
        return notificationRepository.findByCandidatId(current(auth).id);
    }
}
