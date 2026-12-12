package ma.edoct.repository;

import ma.edoct.model.Professeur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProfesseurRepository extends JpaRepository<Professeur, Long> {
    Professeur findByUserId(Integer userId);
}
