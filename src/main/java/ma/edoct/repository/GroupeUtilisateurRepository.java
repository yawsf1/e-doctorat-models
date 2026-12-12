package ma.edoct.repository;

import ma.edoct.model.GroupeUtilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GroupeUtilisateurRepository extends JpaRepository<GroupeUtilisateur, Integer> {
    GroupeUtilisateur findByName(String name);
}
