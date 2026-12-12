package ma.edoct.security;

import ma.edoct.model.GroupeUtilisateur;
import ma.edoct.model.Professeur;
import ma.edoct.model.Utilisateur;
import ma.edoct.repository.GroupeUtilisateurRepository;
import ma.edoct.repository.ProfesseurRepository;
import ma.edoct.repository.UtilisateurRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.user.OAuth2User;

@Configuration
public class OAuth2UserServiceConfig {

    @Bean
    public OAuth2UserService<OAuth2UserRequest, OAuth2User> oauth2UserService(
            UtilisateurRepository utilisateurRepository,
            GroupeUtilisateurRepository groupeRepository,
            ProfesseurRepository professeurRepository) {
        DefaultOAuth2UserService delegate = new DefaultOAuth2UserService();
        return request -> {
            OAuth2User oauthUser = delegate.loadUser(request);
            String email = oauthUser.getAttribute("email");
            if (email != null) {
                Utilisateur user = utilisateurRepository.findByUsername(email);
                if (user == null) {
                    String nom = oauthUser.getAttribute("family_name");
                    String prenom = oauthUser.getAttribute("given_name");
                    user = new Utilisateur(email, "{noop}oauth2", email, prenom == null ? "" : prenom, nom == null ? "" : nom);
                    GroupeUtilisateur groupe = groupeRepository.findByName("ROLE_PROFESSEUR");
                    if (groupe == null) {
                        groupe = groupeRepository.save(new GroupeUtilisateur("ROLE_PROFESSEUR"));
                    }
                    user.groupes.add(groupe);
                    user = utilisateurRepository.save(user);
                }
                if (professeurRepository.findByUserId(user.id) == null) {
                    Professeur p = new Professeur();
                    p.userId = user.id;
                    p.grade = "";
                    p.pathPhoto = "";
                    professeurRepository.save(p);
                }
            }
            return oauthUser;
        };
    }
}
