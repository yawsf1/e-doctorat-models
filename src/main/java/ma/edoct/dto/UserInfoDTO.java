package ma.edoct.dto;

import java.util.Set;

public class UserInfoDTO {
    private Integer id;
    private String username;
    private String email;
    private String nom;
    private String prenom;
    private Set<String> groupes;

    public UserInfoDTO(Integer id, String username, String email, String nom, String prenom, Set<String> groupes) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.nom = nom;
        this.prenom = prenom;
        this.groupes = groupes;
    }

    public Integer getId() { return id; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getNom() { return nom; }
    public String getPrenom() { return prenom; }
    public Set<String> getGroupes() { return groupes; }
}
