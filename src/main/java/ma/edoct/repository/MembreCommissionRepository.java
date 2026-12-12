package ma.edoct.repository;

import ma.edoct.model.MembreCommission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MembreCommissionRepository extends JpaRepository<MembreCommission, Long> {
    List<MembreCommission> findByProfesseurId(Long professeurId);
}
