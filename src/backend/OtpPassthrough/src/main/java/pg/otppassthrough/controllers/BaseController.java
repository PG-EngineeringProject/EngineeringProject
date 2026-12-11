package pg.otppassthrough.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/api/health")
public class BaseController {
    @GetMapping
    public ResponseEntity<?> isAlive() {
        return ResponseEntity.ok().build();
    }
}
