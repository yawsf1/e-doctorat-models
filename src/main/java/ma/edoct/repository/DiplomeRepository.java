package ma.edoct.repository;

import ma.edoct.model.Diplome;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DiplomeRepository extends JpaRepository<Diplome, Long> {
    List<Diplome> findByCandidatId(Long candidatId);
}
