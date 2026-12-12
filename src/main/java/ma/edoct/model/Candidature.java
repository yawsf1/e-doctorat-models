package ma.edoct.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "candidat_postuler")
public class Candidature {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "pathFile", length = 100) private String pathFile;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "sujet_id", nullable = false) @JsonIgnore private Sujet sujet;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "candidat_id", nullable = false) @JsonIgnore private Candidat candidat;
    public Candidature() {}
    public Candidature(Candidat candidat, Sujet sujet, String pathFile) {
        this.candidat = candidat; this.sujet = sujet; this.pathFile = pathFile;
    }
    public Long getId() { return id; }
    public Long getCandidatId() { return candidat == null ? null : candidat.id; }
    public Long getSujetId() { return sujet == null ? null : sujet.getId(); }
    public String getPathFile() { return pathFile; }
    public Candidat getCandidat() { return candidat; }
    public Sujet getSujet() { return sujet; }
    public void setPathFile(String value) { pathFile = value; }
    public void setSujet(Sujet value) { sujet = value; }

    @JsonProperty("sujetTitre")
    public String getSujetTitre() { return sujet == null ? null : sujet.getTitre(); }

    @JsonProperty("valider")
    public Boolean getValider() { return null; }
}
