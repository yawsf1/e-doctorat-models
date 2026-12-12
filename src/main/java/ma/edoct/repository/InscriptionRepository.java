package ma.edoct.repository;

import ma.edoct.model.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {
    List<Inscription> findBySujetProfesseurId(Long professeurId);
}
