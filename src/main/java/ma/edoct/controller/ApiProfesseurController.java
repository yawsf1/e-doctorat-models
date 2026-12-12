package ma.edoct.controller;

import ma.edoct.model.*;
import ma.edoct.repository.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/professeur")
public class ApiProfesseurController {
    private final ProfesseurRepository professeurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final SujetRepository sujetRepository;
    private final CandidatureRepository candidatureRepository;
    private final InscriptionRepository inscriptionRepository;
    private final MembreCommissionRepository membreCommissionRepository;
    private final CommissionRepository commissionRepository;
    private final EvaluationRepository evaluationRepository;
    private final CandidatRepository candidatRepository;
    private final NotificationRepository notificationRepository;

    public ApiProfesseurController(ProfesseurRepository professeurRepository,
                                   UtilisateurRepository utilisateurRepository,
                                   SujetRepository sujetRepository,
                                   CandidatureRepository candidatureRepository,
                                   InscriptionRepository inscriptionRepository,
                                   MembreCommissionRepository membreCommissionRepository,
                                   CommissionRepository commissionRepository,
                                   EvaluationRepository evaluationRepository,
                                   CandidatRepository candidatRepository,
                                   NotificationRepository notificationRepository) {
        this.professeurRepository = professeurRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.sujetRepository = sujetRepository;
        this.candidatureRepository = candidatureRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.membreCommissionRepository = membreCommissionRepository;
        this.commissionRepository = commissionRepository;
        this.evaluationRepository = evaluationRepository;
        this.candidatRepository = candidatRepository;
        this.notificationRepository = notificationRepository;
    }

    private Professeur current(Authentication auth) {
        Utilisateur u = utilisateurRepository.findByUsername(auth.getName());
        if (u == null && auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User oauthUser) {
            String email = oauthUser.getAttribute("email");
            if (email != null) u = utilisateurRepository.findByUsername(email);
        }
        if (u == null) throw new IllegalArgumentException("Utilisateur introuvable");
        Professeur p = professeurRepository.findByUserId(u.id);
        if (p == null) throw new IllegalArgumentException("Profil professeur introuvable");
        return p;
    }

    @GetMapping("/sujets")
    public List<Sujet> sujets(Authentication auth) {
        Long profId = current(auth).id;
        return sujetRepository.findAll().stream().filter(s -> profId.equals(s.getProfesseurId())).toList();
    }

    @PostMapping("/sujets")
    public Sujet proposer(Authentication auth, @RequestBody Sujet body) {
        Professeur p = current(auth);
        Sujet s = new Sujet(body.getTitre(), body.getDescription(), body.isPublier(), p.id, body.getCoDirecteurId(), body.getFormationDoctoraleId());
        return sujetRepository.save(s);
    }

    @PutMapping("/sujets/{id}")
    public Sujet modifier(Authentication auth, @PathVariable Long id, @RequestBody Sujet body) {
        Professeur p = current(auth);
        Sujet s = sujetRepository.findById(id).orElseThrow();
        if (!p.id.equals(s.getProfesseurId())) throw new IllegalArgumentException("Accès refusé");
        s.setTitre(body.getTitre());
        s.setDescription(body.getDescription());
        s.setPublier(body.isPublier());
        s.setCoDirecteurId(body.getCoDirecteurId());
        s.setFormationDoctoraleId(body.getFormationDoctoraleId());
        return sujetRepository.save(s);
    }

    @GetMapping("/candidats")
    public List<Candidat> candidats(Authentication auth) {
        return candidatureRepository.findCandidatsByProfesseurId(current(auth).id);
    }

    @GetMapping("/commissions")
    public List<Commission> commissions(Authentication auth) {
        List<Long> ids = membreCommissionRepository.findByProfesseurId(current(auth).id)
                .stream().map(m -> m.commissionId).toList();
        return commissionRepository.findAllById(ids);
    }

    @GetMapping("/commissions/{id}/examens")
    public List<Evaluation> examens(Authentication auth, @PathVariable Long id) {
        boolean membre = membreCommissionRepository.findByProfesseurId(current(auth).id)
                .stream().anyMatch(m -> id.equals(m.commissionId));
        if (!membre) throw new IllegalArgumentException("Accès refusé");
        return evaluationRepository.findByCommissionId(id);
    }

    @PutMapping("/examens/{id}")
    public Evaluation examiner(Authentication auth, @PathVariable Long id, @RequestBody Evaluation body) {
        Evaluation e = evaluationRepository.findById(id).orElseThrow();
        boolean membre = membreCommissionRepository.findByProfesseurId(current(auth).id)
                .stream().anyMatch(m -> e.commissionId.equals(m.commissionId));
        if (!membre) throw new IllegalArgumentException("Accès refusé");
        e.decision = body.decision;
        e.noteDossier = body.noteDossier;
        e.noteEntretien = body.noteEntretien;
        e.publier = body.publier;
        e.valider = body.valider;
        Evaluation saved = evaluationRepository.save(e);
        if (body.publier) {
            NotificationCandidat n = new NotificationCandidat();
            n.type = "RESULTAT";
            n.candidatId = saved.candidatId;
            n.commissionId = saved.commissionId;
            n.sujetId = saved.sujetId;
            notificationRepository.save(n);
        }
        return saved;
    }

    @GetMapping("/inscriptions")
    public List<Inscription> inscriptions(Authentication auth) {
        return inscriptionRepository.findBySujetProfesseurId(current(auth).id);
    }

    @GetMapping("/candidats/{id}")
    public Candidat candidatDetails(Authentication auth, @PathVariable Long id) {
        Professeur p = current(auth);
        boolean own = candidatureRepository.findCandidatsByProfesseurId(p.id).stream().anyMatch(c -> id.equals(c.id));
        boolean inCommission = membreCommissionRepository.findByProfesseurId(p.id).stream()
                .flatMap(m -> evaluationRepository.findByCommissionId(m.commissionId).stream())
                .anyMatch(e -> id.equals(e.candidatId));
        if (!own && !inCommission) throw new IllegalArgumentException("Accès refusé");
        return candidatRepository.findById(id).orElseThrow();
    }

    @GetMapping("/sujets/{id}/pv")
    public ResponseEntity<byte[]> pv(Authentication auth, @PathVariable Long id) {
        Professeur p = current(auth);
        Sujet sujet = sujetRepository.findById(id).orElseThrow();
        if (!p.id.equals(sujet.getProfesseurId())) throw new IllegalArgumentException("Accès refusé");
        List<Evaluation> evals = evaluationRepository.findBySujetId(id);
        StringBuilder sb = new StringBuilder();
        sb.append("Sujet;CandidatId;NoteDossier;NoteEntretien;Decision;Valider\n");
        for (Evaluation e : evals) {
            sb.append(sujet.getTitre()).append(";")
              .append(e.candidatId).append(";")
              .append(e.noteDossier).append(";")
              .append(e.noteEntretien).append(";")
              .append(e.decision == null ? "" : e.decision).append(";")
              .append(e.valider).append("\n");
        }
        byte[] bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"pv-sujet-" + id + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }
}
