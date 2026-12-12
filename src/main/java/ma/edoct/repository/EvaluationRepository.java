package ma.edoct.repository;

import ma.edoct.model.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
    List<Evaluation> findByCommissionId(Long commissionId);
    List<Evaluation> findBySujetId(Long sujetId);
}
