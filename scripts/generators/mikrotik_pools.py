"""Content pools for MikroTik MTCNA question generation.

Blueprint-aligned to the MikroTik Certified Network Associate (MTCNA)
training outline: RouterOS management, addressing/DHCP, static routing,
firewall/NAT, wireless basics, VPN basics, tools and management.
"""

MTCNA_SECTIONS = {
    "1.0 RouterOS basics": ("1.0 RouterOS basics", 14.29),
    "2.0 Addressing and DHCP": ("2.0 Addressing and DHCP", 14.29),
    "3.0 Static routing": ("3.0 Static routing", 14.29),
    "4.0 Firewall and NAT": ("4.0 Firewall and NAT", 14.29),
    "5.0 Wireless basics": ("5.0 Wireless basics", 14.29),
    "6.0 VPN basics": ("6.0 VPN basics", 14.28),
    "7.0 Tools and management": ("7.0 Tools and management", 14.28),
}

MTCNA_TERMS = [
    # 1.0 RouterOS basics
    ("RouterOS", "The MikroTik network operating system used on RouterBOARD devices.", "1.0 RouterOS basics"),
    ("WinBox", "The MikroTik graphical administration utility for RouterOS devices.", "1.0 RouterOS basics"),
    ("Console (CLI)", "The text command-line interface for managing a RouterOS device.", "1.0 RouterOS basics"),
    ("Safe Mode", "A temporary RouterOS mode where configuration changes roll back automatically unless confirmed.", "1.0 RouterOS basics"),
    ("Interface list", "The RouterOS list of network interfaces shown by /interface print.", "1.0 RouterOS basics"),
    ("New Terminal", "The WinBox window that opens a CLI console session to the device.", "1.0 RouterOS basics"),
    ("Export", "A RouterOS text representation of the current configuration produced by /export.", "1.0 RouterOS basics"),
    ("Backup", "A binary RouterOS archive with the device configuration and users, saved with /system backup.", "1.0 RouterOS basics"),
    # 2.0 Addressing and DHCP
    ("IP address assignment", "Assigning an IP address and mask to an interface with /ip address.", "2.0 Addressing and DHCP"),
    ("DHCP server", "A RouterOS service that leases IP addresses to clients automatically.", "2.0 Addressing and DHCP"),
    ("DHCP client", "A RouterOS interface configured to obtain its IP address from a DHCP server.", "2.0 Addressing and DHCP"),
    ("Default gateway", "The router address hosts use to reach networks outside their own subnet.", "2.0 Addressing and DHCP"),
    ("ARP table", "The RouterOS list mapping IP addresses to MAC addresses learned on local segments.", "2.0 Addressing and DHCP"),
    ("DNS client", "RouterOS resolver settings that map hostnames to IP addresses.", "2.0 Addressing and DHCP"),
    ("IP pool", "A range of addresses a RouterOS DHCP server may lease to clients.", "2.0 Addressing and DHCP"),
    ("Lease time", "How long a DHCP client may keep its leased address before renewing it.", "2.0 Addressing and DHCP"),
    # 3.0 Static routing
    ("Static route", "A manually configured RouterOS route to a destination network.", "3.0 Static routing"),
    ("Default route", "A static route with destination 0.0.0.0/0 used when no specific route matches.", "3.0 Static routing"),
    ("Recursive next hop", "A route whose gateway is resolved through another route in the routing table.", "3.0 Static routing"),
    ("Distance", "The RouterOS administrative distance used to prefer between routes to the same destination.", "3.0 Static routing"),
    ("Main routing table", "The default RouterOS routing table used for forwarding decisions.", "3.0 Static routing"),
    ("Gateway", "The next-hop IP address a RouterOS route sends traffic to.", "3.0 Static routing"),
    ("Check gateway", "RouterOS route monitoring that probes the gateway reachability (ping or ARP).", "3.0 Static routing"),
    ("Routing mark", "A label applied to packets to select an alternate routing table.", "3.0 Static routing"),
    # 4.0 Firewall and NAT
    ("Firewall filter", "RouterOS rules in filter chains that accept, drop or reject packets.", "4.0 Firewall and NAT"),
    ("Masquerade", "Source NAT that rewrites the source address to the WAN interface address.", "4.0 Firewall and NAT"),
    ("Source NAT", "NAT that changes the source address of outbound packets.", "4.0 Firewall and NAT"),
    ("Destination NAT", "NAT that rewrites the destination address of inbound packets, for port forwarding.", "4.0 Firewall and NAT"),
    ("Connection tracking", "RouterOS stateful tracking that records flows so return traffic is recognized.", "4.0 Firewall and NAT"),
    ("Address list", "A named RouterOS list of IP addresses referenced by firewall rules.", "4.0 Firewall and NAT"),
    ("Input chain", "The firewall chain processing packets destined to the router itself.", "4.0 Firewall and NAT"),
    ("Forward chain", "The firewall chain processing packets routed through the router.", "4.0 Firewall and NAT"),
    # 5.0 Wireless basics
    ("SSID", "The wireless network name broadcast by an access point.", "5.0 Wireless basics"),
    ("AP bridge mode", "Wireless mode where the interface acts as an access point and bridges clients to the LAN.", "5.0 Wireless basics"),
    ("Wireless frequency", "The radio channel frequency a RouterOS wireless interface uses.", "5.0 Wireless basics"),
    ("Security profile", "A RouterOS wireless configuration set holding authentication and encryption settings.", "5.0 Wireless basics"),
    ("Station mode", "Wireless mode where the interface joins an existing access point as a client.", "5.0 Wireless basics"),
    ("CAPsMAN", "Centralized management of multiple MikroTik access points from one controller.", "5.0 Wireless basics"),
    ("Signal strength", "Received signal level in dBm shown for a wireless transmission.", "5.0 Wireless basics"),
    ("Virtual AP", "An additional virtual wireless interface with its own SSID on one radio.", "5.0 Wireless basics"),
    # 6.0 VPN basics
    ("PPTP", "Point-to-Point Tunneling Protocol, a legacy VPN tunnel protocol.", "6.0 VPN basics"),
    ("L2TP", "Layer 2 Tunneling Protocol used to carry PPP sessions over IP networks.", "6.0 VPN basics"),
    ("SSTP", "Secure Socket Tunneling Protocol, a VPN protocol running over TLS.", "6.0 VPN basics"),
    ("OpenVPN", "Open-source TLS-based VPN technology supported by RouterOS.", "6.0 VPN basics"),
    ("IPsec", "A RouterOS VPN framework providing encryption and authentication of IP traffic.", "6.0 VPN basics"),
    ("GRE tunnel", "A generic routing encapsulation tunnel between two endpoints.", "6.0 VPN basics"),
    ("EoIP", "Ethernet over IP tunnel that bridges Layer 2 traffic over an IP network.", "6.0 VPN basics"),
    ("PPP secret", "A RouterOS user record used to authenticate dial-in VPN clients.", "6.0 VPN basics"),
    # 7.0 Tools and management
    ("Ping tool", "The RouterOS /tool ping utility that tests ICMP reachability.", "7.0 Tools and management"),
    ("Traceroute tool", "The RouterOS /tool traceroute utility that lists hops toward a destination.", "7.0 Tools and management"),
    ("Torch", "A RouterOS real-time tool showing which traffic flows pass an interface.", "7.0 Tools and management"),
    ("Graphing", "RouterOS resource/interface graphs stored and served by the device.", "7.0 Tools and management"),
    ("Logging action", "A RouterOS rule part that sends log messages to memory, disk or syslog.", "7.0 Tools and management"),
    ("User group", "A RouterOS permission set that limits what users can manage.", "7.0 Tools and management"),
    ("Script", "A stored RouterOS command sequence executed manually or by a scheduler.", "7.0 Tools and management"),
    ("Scheduler", "A RouterOS timer that runs scripts or commands at planned times.", "7.0 Tools and management"),
]

MTCNA_COMMANDS = [
    ("/ip address print", "shows assigned IP addresses", "2.0 Addressing and DHCP"),
    ("/ip route print", "shows the routing table", "3.0 Static routing"),
    ("/ip dhcp-server lease print", "shows active DHCP leases", "2.0 Addressing and DHCP"),
    ("/interface print", "lists interfaces and their states", "1.0 RouterOS basics"),
    ("/interface wireless print", "shows wireless interface configuration", "5.0 Wireless basics"),
    ("/ip firewall nat print", "shows NAT rules", "4.0 Firewall and NAT"),
    ("/ip firewall filter print", "shows firewall filter rules", "4.0 Firewall and NAT"),
    ("/system backup save", "saves a binary configuration backup", "7.0 Tools and management"),
    ("/export", "outputs the configuration as text commands", "1.0 RouterOS basics"),
    ("/tool ping", "tests ICMP reachability to a host", "7.0 Tools and management"),
    ("/tool traceroute", "traces the path to a destination host", "7.0 Tools and management"),
    ("/ip service print", "shows enabled management services", "7.0 Tools and management"),
    ("/user print", "lists RouterOS users", "7.0 Tools and management"),
    ("/log print", "shows recent RouterOS log entries", "7.0 Tools and management"),
    ("/system resource print", "shows CPU and memory usage", "7.0 Tools and management"),
    ("/interface bridge port print", "shows bridge member ports", "1.0 RouterOS basics"),
]

MTCNA_SCENARIOS = [
    ("Hosts on the LAN get IP addresses but cannot reach the Internet.", "The WAN interface has an IP address but no masquerade NAT rule exists.", "Add a masquerade source NAT rule for the LAN subnet on the WAN interface.", "4.0 Firewall and NAT"),
    ("A laptop connected to the LAN shows an address 169.254.x.x.", "The DHCP server pool is exhausted and every lease is taken.", "Enlarge the DHCP pool or shorten lease time so addresses become available.", "2.0 Addressing and DHCP"),
    ("A wireless client cannot associate to the office SSID.", "The client uses WPA2 while the security profile requires WPA2/WPA3 transition with a different passphrase.", "Align the security profile settings and passphrase on both sides.", "5.0 Wireless basics"),
    ("Ping to the default gateway works but websites fail by name.", "The DNS client has no DNS server configured.", "Configure DNS servers in /ip dns so hostnames resolve.", "2.0 Addressing and DHCP"),
    ("An engineer experimented in terminal and lost remote access.", "Safe Mode was active and the session ended without confirmation.", "The unconfirmed changes were rolled back; reconnect and confirm changes within Safe Mode.", "1.0 RouterOS basics"),
    ("Internal hosts route correctly until the primary gateway link fails.", "A recursive static route depends on a next hop that is itself unreachable after the failure.", "Simplify the route to a directly reachable gateway or add check-gateway monitoring.", "3.0 Static routing"),
    ("A more specific static route sends traffic to the wrong gateway.", "Two routes to the same destination exist with different distances.", "The route with the lower distance wins; adjust distance or remove the wrong route.", "3.0 Static routing"),
    ("A remote VPN user cannot connect with PPTP.", "No PPP secret exists for the user account.", "Create a PPP secret with the correct profile and credentials.", "6.0 VPN basics"),
    ("WinBox stops connecting after a firewall change.", "A new input-chain rule drops traffic to the management port before the accept rule.", "Move the accept rule for the management service above the drop rule.", "4.0 Firewall and NAT"),
    ("All clients lose connectivity every night at the same time.", "A scheduler entry reboots the router at midnight.", "Review /system scheduler entries and remove or fix the nightly restart.", "7.0 Tools and management"),
]

MTCNA_SIMLETS = [
    (
        """[admin@MikroTik] > /ip address print
Flags: X - disabled, I - invalid, D - dynamic
ADDRESS            NETWORK         INTERFACE
172.16.0.1/24      172.16.0.0      ether2
203.0.113.2/30     203.0.113.0     ether1""",
        "Which address is configured on the WAN interface ether1?",
        [("172.16.0.1/24", False), ("203.0.113.2/30", True), ("203.0.113.1/30", False), ("None, ether1 is disabled", False)],
        "The ether1 row shows 203.0.113.2/30 on network 203.0.113.0.",
        "2.0 Addressing and DHCP",
    ),
    (
        """[admin@MikroTik] > /ip route print
Flags: D - dynamic, X - disabled, A - active, C - connect, S - static
DST-ADDRESS        GATEWAY
0.0.0.0/0          203.0.113.1
C 172.16.0.0/24    ether2
C 203.0.113.0/30   ether1""",
        "Where does the router send traffic for an unknown destination?",
        [("To 172.16.0.0/24 via ether2", False), ("To 203.0.113.1, the default gateway", True), ("It drops the traffic", False), ("To 203.0.113.0/30 via ether1", False)],
        "The active default route 0.0.0.0/0 points to gateway 203.0.113.1.",
        "3.0 Static routing",
    ),
    (
        """[admin@MikroTik] > /ip firewall nat print
Flags: X - disabled, I - invalid
0    ;;; masquerade WAN
     chain=srcnat action=masquerade out-interface=ether1""",
        "What does this NAT rule do for LAN hosts?",
        [("Forwards inbound ports to a server", False), ("Rewrites host source addresses to the WAN address", True), ("Blocks traffic from ether1", False), ("Disables connection tracking", False)],
        "srcnat masquerade on ether1 rewrites LAN source addresses to the WAN interface address.",
        "4.0 Firewall and NAT",
    ),
    (
        """[admin@MikroTik] > /ip dhcp-server lease print
Flags: D - dynamic, B - blocked, A - assigned
ADDRESS            MAC-ADDRESS       HOST-NAME
172.16.0.101       AA:BB:CC:DD:EE:01  laptop1
172.16.0.102       AA:BB:CC:DD:EE:02  phone1""",
        "How many active DHCP leases are shown?",
        [("One dynamic lease", False), ("Two assigned leases", True), ("No leases", False), ("Four leases", False)],
        "Two rows (both not blocked) show assigned DHCP leases.",
        "2.0 Addressing and DHCP",
    ),
    (
        """[admin@MikroTik] > /interface wireless print
Flags: X - disabled, R - running
 0  R  name="wlan1" mode=ap-bridge ssid="Office" frequency=2412""",
        "In which mode does wlan1 operate?",
        [("Station (client)", False), ("Access point bridge (AP)", True), ("Disabled", False), ("WDS slave only", False)],
        "mode=ap-bridge means the interface operates as an access point.",
        "5.0 Wireless basics",
    ),
]
