package ma.edoct.controller;

import ma.edoct.dto.RegisterRequest;
import ma.edoct.dto.UserInfoDTO;
import ma.edoct.model.Candidat;
import ma.edoct.model.GroupeUtilisateur;
import ma.edoct.model.Utilisateur;
import ma.edoct.repository.CandidatRepository;
import ma.edoct.repository.GroupeUtilisateurRepository;
import ma.edoct.repository.UtilisateurRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashSet;
import java.util.Set;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UtilisateurRepository utilisateurRepository;
    private final GroupeUtilisateurRepository groupeRepository;
    private final CandidatRepository candidatRepository;

    public AuthController(UtilisateurRepository utilisateurRepository,
                          GroupeUtilisateurRepository groupeRepository,
                          CandidatRepository candidatRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.groupeRepository = groupeRepository;
        this.candidatRepository = candidatRepository;
    }

    @PostMapping("/register")
    public UserInfoDTO register(@RequestBody RegisterRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            throw new IllegalArgumentException("Email et mot de passe sont obligatoires");
        }
        if (utilisateurRepository.findByUsername(request.getEmail()) != null) {
            throw new IllegalArgumentException("Un compte existe déjà avec cet email");
        }

        String hash = new BCryptPasswordEncoder().encode(request.getPassword());
        Utilisateur user = new Utilisateur(
                request.getEmail(),
                "{bcrypt}" + hash,
                request.getEmail(),
                request.getPrenom() == null ? "" : request.getPrenom(),
                request.getNom() == null ? "" : request.getNom()
        );

        GroupeUtilisateur groupe = groupeRepository.findByName("ROLE_CANDIDAT");
        if (groupe == null) {
            groupe = new GroupeUtilisateur();
            groupe.name = "ROLE_CANDIDAT";
            groupe = groupeRepository.save(groupe);
        }
        user.groupes.add(groupe);
        user = utilisateurRepository.save(user);

        Candidat candidat = new Candidat();
        candidat.userId = user.getId();
        candidat.cne = "";
        candidat.cin = "";
        candidat.adresse = "";
        candidat.ville = "";
        candidat.villeDeNaissance = "";
        candidat.dateDeNaissance = java.time.LocalDate.of(2000, 1, 1);
        candidat.paysId = 1L;
        candidat.fonctionaire = false;
        candidatRepository.save(candidat);

        return toDto(user);
    }

    @GetMapping("/me")
    public UserInfoDTO me(Authentication authentication) {
        String name = authentication.getName();
        Utilisateur user = utilisateurRepository.findByUsername(name);
        if (user == null && authentication.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User oauthUser) {
            String email = oauthUser.getAttribute("email");
            if (email != null) {
                user = utilisateurRepository.findByUsername(email);
            }
        }
        if (user == null) {
            // fallback for OAuth2-only users
            return new UserInfoDTO(null, name, name, "", "", java.util.Set.of("ROLE_PROFESSEUR"));
        }
        return toDto(user);
    }

    private UserInfoDTO toDto(Utilisateur user) {
        Set<String> groupes = new LinkedHashSet<>();
        if (user.groupes != null) {
            for (GroupeUtilisateur g : user.groupes) {
                if (g != null && g.name != null) groupes.add(g.name);
            }
        }
        return new UserInfoDTO(user.id, user.username, user.email, user.last_name, user.first_name, groupes);
    }
}
