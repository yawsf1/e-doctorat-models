package ma.edoct.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity @Table(name = "candidat_notification")
public class NotificationCandidat {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 255) public String type;
    @Column(name = "candidat_id", nullable = false) public Long candidatId;
    @Column(name = "commission_id") public Long commissionId;
    @Column(name = "sujet_id") public Long sujetId;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "candidat_id", insertable = false, updatable = false) @JsonIgnore public Candidat candidat;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "commission_id", insertable = false, updatable = false) @JsonIgnore public Commission commission;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "sujet_id", insertable = false, updatable = false) @JsonIgnore public Sujet sujet;
    public NotificationCandidat() {}
}

