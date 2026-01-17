package com.cih.reclamation_system.backend.service;
import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Priorite;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class ReclamationServiceImplTest {

    private Priorite callResolvePriorityForCategory(Categorie categorie) throws Exception {
        //                                   repo   agent   groupe  client  reponse  categoryRepo messageRepo emailService
        ReclamationServiceImpl impl = new ReclamationServiceImpl (null, null, null,   null,   null, null,      null,       null);
        Method m = ReclamationServiceImpl.class.getDeclaredMethod(
                "resolvePriorityForCategory", Categorie.class
        );
        m.setAccessible(true);
        return (Priorite) m.invoke(impl, categorie);
    }

    @Test
    void fraudMapsToHigh() throws Exception {
        assertEquals(Priorite.HAUTE,
                callResolvePriorityForCategory(Categorie.ChèqueetCarnetdeChèques));
    }

    @Test
    void serviceDelayMapsToMedium() throws Exception {
        assertEquals(Priorite.MOYENNE,
                callResolvePriorityForCategory(Categorie.Service_Client_Agence));
    }

    @Test
    void informationMapsToLow() throws Exception {
        assertEquals(Priorite.BASSE,
                callResolvePriorityForCategory(Categorie.Opposition_ou_Contestation));
    }
}
