package com.example.VyaparMind.Controller;

import com.example.VyaparMind.Config.CustomUserDetails;
import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.AcceptInvitationRequest;
import com.example.VyaparMind.DTO.AcceptInvitationResponse;
import com.example.VyaparMind.Service.BusinessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/invitations")
@RequiredArgsConstructor
public class InvitationController {

    private final BusinessService businessService;

    @PostMapping("/accept")
    public ResponseEntity<APIResponse<AcceptInvitationResponse>> acceptInvitation(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody AcceptInvitationRequest request
    ) {
        AcceptInvitationResponse response = businessService.acceptInvitation(userDetails.getId(), request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Invitation accepted successfully")
        );
    }
}
