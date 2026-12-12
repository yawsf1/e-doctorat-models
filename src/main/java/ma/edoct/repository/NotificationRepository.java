package ma.edoct.repository;

import ma.edoct.model.NotificationCandidat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<NotificationCandidat, Long> {
    List<NotificationCandidat> findByCandidatId(Long candidatId);
}
